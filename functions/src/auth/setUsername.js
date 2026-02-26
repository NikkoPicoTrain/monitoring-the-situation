/**
 * Set username — callable Cloud Function
 *
 * SECURITY: Creates or updates the user's display name in Firestore.
 * Validates the username for length, allowed characters, uniqueness,
 * and checks against a blocked-word list to prevent vulgar, racist,
 * or abusive usernames.
 *
 * Only works once — after display_name_set is true, users cannot change
 * their display name through this function.
 */

import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { containsBadWord } from './blockedWords.js';
import { getVerifiedUser } from '../middleware/auth.js';

const db = getFirestore();

// Username rules
const MIN_LENGTH = 4;
const MAX_LENGTH = 20;
const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

/**
 * Handle a setUsername callable request.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function handleSetUsername(request) {
  const uid = request.auth?.uid;
  if (!uid) {
    return { success: false, error: 'Authentication required' };
  }

  const { username } = request.data || {};

  if (!username || typeof username !== 'string') {
    return { success: false, error: 'Username is required' };
  }

  const trimmed = username.trim();

  // Validate length
  if (trimmed.length < MIN_LENGTH || trimmed.length > MAX_LENGTH) {
    return { success: false, error: `Username must be ${MIN_LENGTH}-${MAX_LENGTH} characters` };
  }

  // Validate characters
  if (!USERNAME_REGEX.test(trimmed)) {
    return { success: false, error: 'Username can only contain letters, numbers, and underscores' };
  }

  // SECURITY: Check against blocked words list
  if (containsBadWord(trimmed)) {
    return { success: false, error: 'That username is not allowed' };
  }

  // Check if user doc already exists with display_name_set = true
  const userRef = db.collection('users').doc(uid);
  const userDoc = await userRef.get();

  // Admins can change their username as many times as they want
  const isAdmin = userDoc.exists && userDoc.data().role === 'admin';

  if (userDoc.exists && userDoc.data().display_name_set === true && !isAdmin) {
    return { success: false, error: 'Username already set' };
  }

  // SECURITY: Claim the username atomically using a transaction.
  // The usernames collection uses the lowercase name as the doc ID,
  // so two simultaneous requests for the same name will fail — only
  // one transaction can create the doc.
  const nameLower = trimmed.toLowerCase();
  const nameRef = db.collection('usernames').doc(nameLower);
  const isAnonymous = request.auth?.token?.firebase?.sign_in_provider === 'anonymous';
  const oldNameLower = userDoc.exists ? userDoc.data().display_name_lower : null;

  try {
    await db.runTransaction(async (txn) => {
      const nameDoc = await txn.get(nameRef);

      // If the username doc exists and belongs to someone else, reject
      if (nameDoc.exists && nameDoc.data().uid !== uid) {
        throw new Error('Username is already taken');
      }

      // Release the old username reservation if the name changed
      if (oldNameLower && oldNameLower !== nameLower) {
        txn.delete(db.collection('usernames').doc(oldNameLower));
      }

      // Reserve the new username
      txn.set(nameRef, { uid, claimed_at: FieldValue.serverTimestamp() });

      // Update (or create) the user document
      if (!userDoc.exists) {
        txn.set(userRef, {
          display_name: trimmed,
          display_name_lower: nameLower,
          display_name_set: true,
          email: request.auth?.token?.email || null,
          created_at: FieldValue.serverTimestamp(),
          last_login: FieldValue.serverTimestamp(),
          subscription_status: 'free',
          role: 'user',
          banned_flag: false,
          is_anonymous: isAnonymous,
          theme_preference: 'dark',
          dashboard_layout_settings: {},
          desktop_preferences: {},
        });
      } else {
        txn.update(userRef, {
          display_name: trimmed,
          display_name_lower: nameLower,
          display_name_set: true,
        });
      }
    });
  } catch (err) {
    // Transaction contention or uniqueness violation
    if (err.message === 'Username is already taken') {
      return { success: false, error: 'Username is already taken' };
    }
    console.error(`[Auth] setUsername transaction failed for ${uid}:`, err);
    return { success: false, error: 'Failed to set username, please try again' };
  }

  console.log(`[Auth] Username set for ${uid}: ${trimmed}`);
  return { success: true };
}
