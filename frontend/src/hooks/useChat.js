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
 * The subscription is gated on userId to avoid a race condition
 * where Firestore denies the listener before Firebase Auth has
 * resolved (permission-denied kills the listener permanently).
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { subscribeToChatMessages, sendMessage, reportMessage } from '../firebase/firestore.js';

/**
 * @param {string} chatId - Firestore chat document ID
 * @param {object} options - Hook options
 * @param {number} options.pageSize - Messages per page (default 50)
 * @param {string|null} options.userId - Authenticated user's UID. Subscription
 *   only starts once this is non-null, preventing the listener from firing
 *   before Firebase Auth resolves. When it changes (sign-in/out), the
 *   listener re-subscribes automatically.
 */
export function useChat(chatId, { pageSize = 50, userId = null } = {}) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const lastSnapshotRef = useRef(null);

  // Subscribe to real-time chat messages — only when authenticated
  useEffect(() => {
    if (!chatId || !userId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    const unsubscribe = subscribeToChatMessages(
      chatId,
      (newMessages, snapshot) => {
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
  }, [chatId, pageSize, userId]);

  // Send a message via Cloud Function
  const send = useCallback(
    async (message) => {
      if (!chatId || !message?.trim()) return;

      setSending(true);
      setError(null);

      try {
        const result = await sendMessage({ chatId, message: message.trim() });
        if (!result.data.success) {
          setError(result.data.error);
        }
        return result.data;
      } catch (err) {
        const errorMessage = err.message || 'Failed to send message';
        setError(errorMessage);
        return { success: false, error: errorMessage };
      } finally {
        setSending(false);
      }
    },
    [chatId],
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
  };
}
