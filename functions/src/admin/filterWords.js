/**
 * Manage chat filter words — callable Cloud Function (admin only)
 *
 * SECURITY: Only admins can add or remove filter words.
 * Filter words are stored in settings/chat_filters and applied
 * server-side in sendMessage before messages are stored.
 * Matched words are replaced with asterisks.
 */

import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { requireRole } from '../middleware/auth.js';

const db = getFirestore();
const FILTER_DOC = db.collection('settings').doc('chat_filters');

/**
 * Handle setFilterWords callable request.
 * Accepts { action: 'add' | 'remove' | 'list', word?: string }
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, words?: string[], error?: string }>}
 */
export async function handleSetFilterWords(request) {
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    return { success: false, error: 'Authentication required' };
  }

  try {
    await requireRole(callerUid, ['admin']);
  } catch (err) {
    return { success: false, error: 'Admin access required' };
  }

  const { action, word } = request.data || {};

  if (action === 'list') {
    const doc = await FILTER_DOC.get();
    const words = doc.exists ? doc.data().words || [] : [];
    return { success: true, words };
  }

  if (action === 'add') {
    if (!word || typeof word !== 'string') {
      return { success: false, error: 'Word is required' };
    }
    const clean = word.trim().toLowerCase();
    if (clean.length < 2 || clean.length > 50) {
      return { success: false, error: 'Word must be 2-50 characters' };
    }
    await FILTER_DOC.set(
      { words: FieldValue.arrayUnion(clean), updated_at: FieldValue.serverTimestamp() },
      { merge: true },
    );
    const doc = await FILTER_DOC.get();
    return { success: true, words: doc.data().words || [] };
  }

  if (action === 'remove') {
    if (!word || typeof word !== 'string') {
      return { success: false, error: 'Word is required' };
    }
    const clean = word.trim().toLowerCase();
    await FILTER_DOC.update({
      words: FieldValue.arrayRemove(clean),
      updated_at: FieldValue.serverTimestamp(),
    });
    const doc = await FILTER_DOC.get();
    return { success: true, words: doc.exists ? doc.data().words || [] : [] };
  }

  return { success: false, error: 'Invalid action. Use add, remove, or list.' };
}
