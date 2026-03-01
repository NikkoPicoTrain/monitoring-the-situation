/**
 * Admin delete user account — callable Cloud Function (admin only)
 *
 * SECURITY: Only admins can forcefully delete another user's account.
 * This performs the same cleanup as user-initiated deletion:
 * - Deletes user doc, configs, subscriptions, rate limits
 * - Anonymizes their chat messages
 * - Deletes their Firebase Auth account
 *
 * Admins cannot delete other admins (protection against rogue admin).
 */

import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { requireRole } from '../middleware/auth.js';

const db = getFirestore();

/**
 * Handle an adminDeleteUser callable request.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function handleAdminDeleteUser(request) {
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    return { success: false, error: 'Authentication required' };
  }

  try {
    await requireRole(callerUid, ['admin']);
  } catch (err) {
    return { success: false, error: 'Admin access required' };
  }

  const { targetUserId } = request.data || {};

  if (!targetUserId || typeof targetUserId !== 'string') {
    return { success: false, error: 'Target user ID is required' };
  }

  if (targetUserId === callerUid) {
    return { success: false, error: 'Cannot delete your own account from admin panel' };
  }

  const targetDoc = await db.collection('users').doc(targetUserId).get();
  if (!targetDoc.exists) {
    return { success: false, error: 'User not found' };
  }

  if (targetDoc.data().role === 'admin') {
    return { success: false, error: 'Cannot delete another admin' };
  }

  const isAnonymous = targetDoc.data().is_anonymous === true;

  // 1. Clean up Firestore data
  const batch = db.batch();

  // Release username reservation
  if (targetDoc.data().display_name_lower) {
    batch.delete(db.collection('usernames').doc(targetDoc.data().display_name_lower));
  }

  batch.delete(db.collection('users').doc(targetUserId));
  batch.delete(db.collection('subscriptions').doc(targetUserId));

  const configsSnap = await db
    .collection('configs')
    .where('user_id', '==', targetUserId)
    .get();
  configsSnap.docs.forEach((d) => batch.delete(d.ref));

  const rateLimitsSnap = await db
    .collection('rate_limits')
    .where('__name__', '>=', `${targetUserId}_`)
    .where('__name__', '<', `${targetUserId}_\uf8ff`)
    .get();
  rateLimitsSnap.docs.forEach((d) => batch.delete(d.ref));

  await batch.commit();

  // 2. Anonymize messages for non-anonymous users
  if (!isAnonymous) {
    const chatsSnap = await db.collection('chats').get();
    for (const chatDoc of chatsSnap.docs) {
      const messagesSnap = await chatDoc.ref
        .collection('messages')
        .where('sender_id', '==', targetUserId)
        .get();

      if (messagesSnap.empty) continue;

      const msgBatch = db.batch();
      messagesSnap.docs.forEach((msgDoc) => {
        msgBatch.update(msgDoc.ref, {
          sender_id: '[deleted]',
          sender_display_name: '[deleted]',
        });
      });
      await msgBatch.commit();
    }
  }

  // 3. Delete Firebase Auth account
  try {
    await getAuth().deleteUser(targetUserId);
  } catch (err) {
    if (err.code !== 'auth/user-not-found') {
      console.error(`[Admin] Failed to delete auth user ${targetUserId}:`, err);
    }
  }

  console.log(`[Admin] User ${targetUserId} deleted by admin ${callerUid}`);

  return { success: true, message: 'User account deleted' };
}
