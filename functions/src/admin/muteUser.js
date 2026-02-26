/**
 * Mute/unmute user — callable Cloud Function (admin only)
 *
 * SECURITY: Only admins can mute users. Muting sets a muted_until
 * timestamp on the user document. The sendMessage function checks
 * this field and blocks messages from muted users until the
 * timestamp expires.
 *
 * Unlike banning, muted users can still read chat and use other
 * app features — they just can't send messages for the duration.
 */

import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { requireRole } from '../middleware/auth.js';

const db = getFirestore();

/**
 * Handle a muteUser callable request.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function handleMuteUser(request) {
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    return { success: false, error: 'Authentication required' };
  }

  try {
    await requireRole(callerUid, ['admin']);
  } catch (err) {
    return { success: false, error: 'Admin access required' };
  }

  const { targetUserId, muted, duration, reason } = request.data || {};

  if (!targetUserId || typeof targetUserId !== 'string') {
    return { success: false, error: 'Target user ID is required' };
  }

  // Prevent muting yourself
  if (targetUserId === callerUid) {
    return { success: false, error: 'Cannot mute yourself' };
  }

  const targetDoc = await db.collection('users').doc(targetUserId).get();
  if (!targetDoc.exists) {
    return { success: false, error: 'User not found' };
  }

  if (targetDoc.data().role === 'admin') {
    return { success: false, error: 'Cannot mute another admin' };
  }

  if (muted === false) {
    // Unmute
    await db.collection('users').doc(targetUserId).update({
      muted_until: null,
      muted_by: null,
      mute_reason: null,
    });

    console.log(`[Admin] User ${targetUserId} unmuted by ${callerUid}`);
    return { success: true, message: 'User unmuted' };
  }

  // Mute for a duration (in minutes), default 30
  const durationMinutes = typeof duration === 'number' && duration > 0 ? Math.min(duration, 10080) : 30;
  const mutedUntil = new Date(Date.now() + durationMinutes * 60 * 1000);

  await db.collection('users').doc(targetUserId).update({
    muted_until: mutedUntil,
    muted_by: callerUid,
    mute_reason: reason || 'Muted by admin',
    muted_at: FieldValue.serverTimestamp(),
  });

  console.log(`[Admin] User ${targetUserId} muted for ${durationMinutes}min by ${callerUid}`);

  return { success: true, message: `User muted for ${durationMinutes} minutes` };
}
