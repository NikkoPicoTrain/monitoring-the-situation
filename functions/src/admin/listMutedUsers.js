/**
 * List muted/banned/shadowbanned users — callable Cloud Function (admin only)
 *
 * SECURITY: Only admins can view the moderation list.
 * Returns users who are currently muted, banned, or shadowbanned.
 */

import { getFirestore } from 'firebase-admin/firestore';
import { requireRole } from '../middleware/auth.js';

const db = getFirestore();

/**
 * Handle a listMutedUsers callable request.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, users?: Array, error?: string }>}
 */
export async function handleListMutedUsers(request) {
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    return { success: false, error: 'Authentication required' };
  }

  try {
    await requireRole(callerUid, ['admin']);
  } catch (err) {
    return { success: false, error: 'Admin access required' };
  }

  const now = new Date();
  const users = [];

  // Fetch muted users (muted_until in the future)
  const mutedSnap = await db.collection('users')
    .where('muted_until', '>', now)
    .limit(100)
    .get();

  for (const doc of mutedSnap.docs) {
    const d = doc.data();
    users.push({
      uid: doc.id,
      display_name: d.display_name || doc.id,
      type: 'muted',
      muted_until: d.muted_until?.toDate?.()?.toISOString() || null,
      muted_by: d.muted_by || null,
      mute_reason: d.mute_reason || null,
    });
  }

  // Fetch banned users
  const bannedSnap = await db.collection('users')
    .where('banned_flag', '==', true)
    .limit(100)
    .get();

  for (const doc of bannedSnap.docs) {
    const d = doc.data();
    users.push({
      uid: doc.id,
      display_name: d.display_name || doc.id,
      type: 'banned',
      banned_by: d.banned_by || null,
      ban_reason: d.ban_reason || null,
    });
  }

  // Fetch shadowbanned users
  const sbSnap = await db.collection('users')
    .where('shadowbanned', '==', true)
    .limit(100)
    .get();

  for (const doc of sbSnap.docs) {
    const d = doc.data();
    users.push({
      uid: doc.id,
      display_name: d.display_name || doc.id,
      type: 'shadowbanned',
      shadowban_by: d.shadowban_by || null,
      shadowban_reason: d.shadowban_reason || null,
    });
  }

  return { success: true, users };
}
