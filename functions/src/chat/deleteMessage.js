/**
 * Delete a chat message — callable Cloud Function
 *
 * SECURITY: Admins/mods can delete any message. Regular users can only
 * delete their own messages. The message document is permanently removed
 * from the subcollection.
 */

import { getFirestore } from 'firebase-admin/firestore';
import { getVerifiedUser } from '../middleware/auth.js';

const db = getFirestore();

/**
 * Handle a deleteMessage callable request.
 *
 * @param {import('firebase-functions/v2/https').CallableRequest} request
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export async function handleDeleteMessage(request) {
  const callerUid = request.auth?.uid;
  if (!callerUid) {
    return { success: false, error: 'Authentication required' };
  }

  let caller;
  try {
    caller = await getVerifiedUser(callerUid);
  } catch (err) {
    return { success: false, error: err.message };
  }

  const { chatId, messageId } = request.data || {};

  if (!chatId || typeof chatId !== 'string') {
    return { success: false, error: 'Chat ID is required' };
  }
  if (!messageId || typeof messageId !== 'string') {
    return { success: false, error: 'Message ID is required' };
  }

  const msgRef = db.collection('chats').doc(chatId).collection('messages').doc(messageId);
  const msgDoc = await msgRef.get();

  if (!msgDoc.exists) {
    return { success: false, error: 'Message not found' };
  }

  const msgData = msgDoc.data();
  const isAdminOrMod = caller.role === 'admin' || caller.role === 'mod';
  const isOwnMessage = msgData.sender_id === callerUid;

  if (!isAdminOrMod && !isOwnMessage) {
    return { success: false, error: 'You can only delete your own messages' };
  }

  await msgRef.delete();

  console.log(`[Chat] Message ${messageId} in ${chatId} deleted by ${callerUid} (${isOwnMessage ? 'self' : 'mod action'})`);

  return { success: true, message: 'Message deleted' };
}
