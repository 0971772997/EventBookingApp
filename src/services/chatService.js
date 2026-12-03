import {
  collection,
  deleteDoc,
  doc,
  increment,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebaseConfig';

/*
 * Cấu trúc dữ liệu nhắn tin & bookmark:
 *  conversations/{uidA}_{uidB}            : cuộc trò chuyện 1-1 (uid sắp xếp tăng dần)
 *     participants: [uidA, uidB]
 *     users: { uid: { fullName, avatar } }
 *     lastMessage, lastSenderId, updatedAt
 *     unread: { uid: số tin chưa đọc }
 *  conversations/{id}/messages/{autoId}   : { senderId, text, createdAt }
 *  users/{uid}/bookmarks/{eventId}        : bản sao gọn của sự kiện đã lưu
 */

export const conversationId = (a, b) => [a, b].sort().join('_');

export const otherParticipantId = (conversation, myUid) =>
  (conversation?.participants || []).find((id) => id !== myUid);

const userInfo = (u) => ({ fullName: u?.fullName || 'User', avatar: u?.avatar || null });

export async function sendMessage(me, other, text) {
  const body = text.trim();
  if (!me?.uid || !other?.uid || !body) return;
  const cid = conversationId(me.uid, other.uid);
  const convRef = doc(db, 'conversations', cid);
  const msgRef = doc(collection(db, 'conversations', cid, 'messages'));

  const batch = writeBatch(db);
  batch.set(
    convRef,
    {
      participants: [me.uid, other.uid].sort(),
      users: { [me.uid]: userInfo(me), [other.uid]: userInfo(other) },
      lastMessage: body,
      lastSenderId: me.uid,
      updatedAt: serverTimestamp(),
      unread: { [other.uid]: increment(1), [me.uid]: 0 },
    },
    { merge: true }
  );
  batch.set(msgRef, { senderId: me.uid, text: body, createdAt: serverTimestamp() });
  await batch.commit();
}

export async function markConversationRead(cid, myUid) {
  if (!cid || !myUid) return;
  try {
    await updateDoc(doc(db, 'conversations', cid), { [`unread.${myUid}`]: 0 });
  } catch (e) {
    // Cuộc trò chuyện chưa tồn tại (chưa có tin nhắn nào) -> bỏ qua
  }
}

/* ---------------- Bookmark ---------------- */

export async function addBookmark(uid, event) {
  if (!uid || !event?.id) return;
  await setDoc(doc(db, 'users', uid, 'bookmarks', event.id), {
    eventId: event.id,
    title: event.title || 'Event',
    date: event.date || '',
    location: event.location || '',
    image: event.image || null,
    createdAt: serverTimestamp(),
  });
}

export async function removeBookmark(uid, eventId) {
  if (!uid || !eventId) return;
  await deleteDoc(doc(db, 'users', uid, 'bookmarks', eventId));
}

export async function toggleBookmark(uid, event, isBookmarked) {
  if (isBookmarked) await removeBookmark(uid, event?.id);
  else await addBookmark(uid, event);
}

/* ---------------- Contact ---------------- */

export async function sendContactMessage(me, { subject, message }) {
  await setDoc(doc(collection(db, 'feedback')), {
    userId: me?.uid || null,
    name: me?.fullName || '',
    email: me?.email || '',
    subject: subject.trim(),
    message: message.trim(),
    createdAt: serverTimestamp(),
  });
}
