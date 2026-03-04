/**
 * useChat hook
 *
 * Provides chat functionality: real-time message subscription,
 * sending messages, and reporting. Follows the existing hook pattern
 * (useState, useEffect, useCallback).
 *
 * SECURITY: All write operations go through Cloud Functions.
 * Messages are loaded via Firestore real-time listeners with
 * cursor-based pagination for performance at scale.
 *
 * Chat reads are public (no auth required) so the subscription
 * starts immediately when chatId is available. Writes still
 * require authentication via Cloud Functions.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { subscribeToChatMessages, sendMessage, reportMessage } from '../firebase/firestore.js';
import { useAuth } from './useAuth.js';

/**
 * @param {string} chatId - Firestore chat document ID
 * @param {object} options - Hook options
 * @param {number} options.pageSize - Messages per page (default 50)
 */
export function useChat(chatId, { pageSize = 50 } = {}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const cooldownRef = useRef(null);
  const lastSnapshotRef = useRef(null);
  const optimisticIdRef = useRef(null);
  const { user, profile, guestDisplayName } = useAuth();

  // Clean up cooldown interval on unmount
  useEffect(() => {
    return () => {
      if (cooldownRef.current) clearInterval(cooldownRef.current);
    };
  }, []);

  // Subscribe to real-time chat messages (public read, no auth needed)
  useEffect(() => {
    if (!chatId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const unsubscribe = subscribeToChatMessages(
      chatId,
      (newMessages, snapshot) => {
        // Clear optimistic message once the real one arrives
        optimisticIdRef.current = null;
        setMessages(newMessages);
        lastSnapshotRef.current = snapshot;
        setLoading(false);
        if (snapshot) setError(null);
      },
      (listenerError) => {
        // Surface the error to consumers
        setError(listenerError);
        setLoading(false);
      },
      pageSize,
    );

    return () => unsubscribe();
  }, [chatId, pageSize]);

  // Start a cooldown countdown timer
  const startCooldown = useCallback((seconds) => {
    if (cooldownRef.current) clearInterval(cooldownRef.current);
    setCooldownLeft(seconds);
    const end = Date.now() + seconds * 1000;
    cooldownRef.current = setInterval(() => {
      const remaining = Math.ceil((end - Date.now()) / 1000);
      if (remaining <= 0) {
        clearInterval(cooldownRef.current);
        cooldownRef.current = null;
        setCooldownLeft(0);
      } else {
        setCooldownLeft(remaining);
      }
    }, 250);
  }, []);

  // Send a message via Cloud Function
  const send = useCallback(
    async (message) => {
      if (!chatId || !message?.trim() || cooldownLeft > 0) return;

      const trimmed = message.trim();

      // Optimistic update: immediately show the message in the UI
      const tempId = `optimistic-${Date.now()}`;
      optimisticIdRef.current = tempId;
      setMessages((prev) => [
        ...prev,
        {
          id: tempId,
          sender_id: user?.uid,
          sender_display_name: profile?.display_name || guestDisplayName || 'You',
          message: trimmed,
          created_at: new Date().toISOString(),
          _optimistic: true,
        },
      ]);

      setSending(true);
      setError(null);

      try {
        const result = await sendMessage({ chatId, message: trimmed });
        if (!result.data.success) {
          // Remove optimistic message on failure
          setMessages((prev) => prev.filter((m) => m.id !== tempId));
          optimisticIdRef.current = null;
          setError(result.data.error);
        } else if (result.data.cooldownSeconds > 0) {
          startCooldown(result.data.cooldownSeconds);
        }
        return result.data;
      } catch (err) {
        // Remove optimistic message on error
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        optimisticIdRef.current = null;
        const errorMessage = err.message || 'Failed to send message';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setSending(false);
      }
    },
    [chatId, cooldownLeft, startCooldown, user, profile, guestDisplayName],
  );

  // Report a message via Cloud Function
  const report = useCallback(
    async (messageId, reason) => {
      if (!chatId || !messageId) return;

      try {
        const result = await reportMessage({ chatId, messageId, reason });
        return result.data;
      } catch (err) {
        return { success: false, error: err.message };
      }
    },
    [chatId],
  );

  return {
    messages,
    loading,
    error,
    sending,
    send,
    report,
    cooldownLeft,
  };
}
