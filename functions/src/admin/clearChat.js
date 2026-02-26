/**
 * Clear all messages in a chat — callable Cloud Function (admin only)
 *
 * SECURITY: Only admins can clear a chat. Deletes all message documents
 * from the specified chat's messages subcollection. The chat document
 * itself is preserved so new messages can still be written.
 *
 * Uses batched deletes (max 500 per batch) to stay within Firestore
 * limits on large chats.
 */

import { getFirestore } from 'firebase-admin/firestore';
import { requireRole } from '../middleware/auth.js';

const db = getFirestore();

/**
 * Handle a clearChat callable request.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, deleted?: number, error?: string }>}
 */
export async function handleClearChat(request) {
  // 1. SECURITY: Verify the caller is an admin
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    return { success: false, error: 'Authentication required' };
  }

  try {
    await requireRole(callerUid, ['admin']);
  } catch (err) {
    return { success: false, error: 'Admin access required' };
  }

  const { chatId } = request.data || {};

  if (!chatId || typeof chatId !== 'string') {
    return { success: false, error: 'Chat ID is required' };
  }

  // 2. Verify the chat exists
  const chatDoc = await db.collection('chats').doc(chatId).get();
  if (!chatDoc.exists) {
    return { success: false, error: 'Chat not found' };
  }

  // 3. Delete all messages in batches of 500 (Firestore limit)
  const messagesRef = db.collection('chats').doc(chatId).collection('messages');
  let totalDeleted = 0;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const snapshot = await messagesRef.limit(500).get();
    if (snapshot.empty) break;

    const batch = db.batch();
    snapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
    totalDeleted += snapshot.size;
  }

  console.log(`[Admin] Chat ${chatId} cleared by ${callerUid} (${totalDeleted} messages deleted)`);

  return { success: true, deleted: totalDeleted };
}
