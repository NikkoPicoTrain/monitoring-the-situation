/**
 * Authentication context provider
 *
 * SECURITY: Provides auth state to the entire app without prop drilling.
 * Listens to Firebase Auth state changes and syncs with the Firestore
 * user profile for role/subscription info.
 *
 * Usage: Wrap <App /> with <AuthProvider> in main.jsx, then use
 * the useAuth() hook in any component that needs auth state.
 *
 * NOTE: This is infrastructure only — no UI changes. The existing
 * components remain untouched.
 */

import { createContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { httpsCallable } from 'firebase/functions';
import { auth, functions, initError } from '../firebase/config.js';
import {
  signInWithGoogle,
  signInWithTwitter,
  signInAsGuest,
  upgradeAnonymousToGoogle,
  upgradeAnonymousToTwitter,
  signOut,
  deleteCurrentUser,
} from '../firebase/auth.js';
import { subscribeToUserProfile, deleteAccount } from '../firebase/firestore.js';
import { generateGuestName } from '../utils/guestName.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // Firebase Auth user
  const [profile, setProfile] = useState(null); // Firestore user profile
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    if (!auth) {
      setError(initError?.message || 'Firebase failed to initialize. Check VITE_FIREBASE_* env vars.');
      setLoading(false);
      return;
    }

    const unsubAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);

      // Ensure Firestore profile exists for this user
      if (firebaseUser && functions) {
        try {
          await httpsCallable(functions, 'ensureProfile')();
        } catch (err) {
          console.warn('[Auth] ensureProfile failed:', err.message);
        }
      }
    });

    return () => unsubAuth();
  }, []);

  // Subscribe to Firestore user profile when auth state changes
  useEffect(() => {
    if (!user) {
      setProfile(null);
      return;
    }

    // SECURITY: Real-time listener ensures we always have the latest
    // role, subscription_status, and banned_flag. If an admin bans
    // a user, the profile update propagates immediately.
    const unsubProfile = subscribeToUserProfile(
      user.uid,
      (profileData) => {
        setProfile(profileData);
      },
      (profileError) => {
        console.warn('[Auth] Profile listener failed:', profileError);
        // Profile stays null — user is still authenticated via Firebase Auth
        // but role/subscription checks will be unavailable
      },
    );

    return () => unsubProfile();
  }, [user]);

  // Delete anonymous account on tab close. Uses the client-side
  // deleteUser API (more reliable in pagehide/beforeunload than a
  // Cloud Function callable). expireGuests is the safety net if
  // this doesn't fire (e.g., browser crash).
  useEffect(() => {
    if (!user?.isAnonymous) return;

    const cleanup = () => {
      deleteAccount().catch(() => {});
      deleteCurrentUser().catch(() => {});
    };

    // pagehide is more reliable than beforeunload on mobile
    window.addEventListener('pagehide', cleanup);
    window.addEventListener('beforeunload', cleanup);
    return () => {
      window.removeEventListener('pagehide', cleanup);
      window.removeEventListener('beforeunload', cleanup);
    };
  }, [user]);

  const handleSignInWithGoogle = useCallback(async () => {
    try {
      setError(null);
      await signInWithGoogle();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const handleSignInWithTwitter = useCallback(async () => {
    try {
      setError(null);
      await signInWithTwitter();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const handleSignInAsGuest = useCallback(async () => {
    try {
      setError(null);
      await signInAsGuest();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const handleUpgradeAccount = useCallback(async () => {
    try {
      setError(null);
      await upgradeAnonymousToGoogle();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const handleUpgradeToTwitter = useCallback(async () => {
    try {
      setError(null);
      await upgradeAnonymousToTwitter();
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      setError(null);
      await signOut();
      setProfile(null);
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  // Client-side guest name: mirrors the Cloud Function's deterministic
  // hash so anonymous users see their Color+Drink name immediately,
  // even if ensureProfile hasn't completed yet.
  const guestDisplayName = user?.isAnonymous ? generateGuestName(user.uid) : null;

  const value = {
    // Auth state
    user,
    profile,
    loading,
    error,
    guestDisplayName,

    // Derived state
    isAuthenticated: !!user,
    isAnonymous: user?.isAnonymous || false,
    isPro: profile?.subscription_status === 'pro',
    isAdmin: profile?.role === 'admin',
    isMod: profile?.role === 'mod' || profile?.role === 'admin',
    isBanned: profile?.banned_flag === true,

    // Actions
    signInWithGoogle: handleSignInWithGoogle,
    signInWithTwitter: handleSignInWithTwitter,
    signInAsGuest: handleSignInAsGuest,
    upgradeAccount: handleUpgradeAccount,
    upgradeToTwitter: handleUpgradeToTwitter,
    signOut: handleSignOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
