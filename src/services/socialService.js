import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  updateDoc,
  addDoc,
  collection,
  writeBatch,
  runTransaction,
  serverTimestamp,
  arrayUnion,
  increment,
} from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { auth, db } from '../config/firebaseConfig';

/*
 * Cấu trúc dữ liệu Firestore (realtime qua onSnapshot):
 *  users/{uid}                       : hồ sơ người dùng
 *  follows/{followerId}_{followingId}: quan hệ theo dõi
 *  notifications/{autoId}            : thông báo gửi tới toUserId
 *  reviews/{organizerId}_{reviewerId}: đánh giá nhà tổ chức (mỗi người 1 đánh giá)
 *  events/{id}                       : sự kiện (thêm organizerId, attendees, goingCount)
 */

// Link chia sẻ: dùng domain Firebase Hosting của project
export const SHARE_BASE_URL = 'https://eventbookingapp-72e93.web.app';

export const DEFAULT_ABOUT =
  'Enjoy your favorite dishe and a lovely your friends and family and have a great time. Food from local food trucks will be available for purchase.';

export const defaultAvatar = (uid) => `https://i.pravatar.cc/300?u=${uid || 'guest'}`;

export function normalizeUser(data = {}) {
  return {
    uid: data.uid,
    fullName: data.fullName || (data.email ? data.email.split('@')[0] : 'User'),
    email: data.email || '',
    avatar: data.avatar || defaultAvatar(data.uid),
    about: data.about ?? '',
    interests: Array.isArray(data.interests) ? data.interests : [],
  };
}

// Tạo hồ sơ cho tài khoản cũ chưa có document trong users
export async function ensureUserProfile(authUser) {
  if (!authUser) return;
  const ref = doc(db, 'users', authUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, {
    uid: authUser.uid,
    fullName: authUser.displayName || (authUser.email || 'User').split('@')[0],
    email: authUser.email || '',
    avatar: authUser.photoURL || defaultAvatar(authUser.uid),
    about: '',
    interests: [],
    createdAt: serverTimestamp(),
  });
}

export async function updateUserProfile(uid, { fullName, avatar, about, interests }) {
  await setDoc(
    doc(db, 'users', uid),
    { uid, fullName, avatar, about, interests, updatedAt: serverTimestamp() },
    { merge: true }
  );
  if (auth.currentUser && auth.currentUser.uid === uid) {
    try {
      await updateProfile(auth.currentUser, { displayName: fullName, photoURL: avatar });
    } catch (e) {
      // Không chặn việc lưu hồ sơ nếu cập nhật Auth profile lỗi
    }
  }
}

/* ---------------- Notifications ---------------- */

export async function createNotification({ toUserId, from, type, event, extra = {} }) {
  if (!toUserId || !from?.uid || toUserId === from.uid) return;
  await addDoc(collection(db, 'notifications'), {
    toUserId,
    fromUserId: from.uid,
    fromName: from.fullName || 'Someone',
    fromAvatar: from.avatar || defaultAvatar(from.uid),
    type, // 'invite' | 'follow' | 'join' | 'review' | 'like'
    eventId: event?.id || null,
    eventTitle: event?.title || null,
    status: type === 'invite' ? 'pending' : null,
    read: false,
    createdAt: serverTimestamp(),
    ...extra,
  });
}

export async function markNotificationsRead(ids) {
  if (!ids.length) return;
  const batch = writeBatch(db);
  ids.forEach((id) => batch.update(doc(db, 'notifications', id), { read: true }));
  await batch.commit();
}

export async function deleteNotifications(ids) {
  if (!ids.length) return;
  const batch = writeBatch(db);
  ids.forEach((id) => batch.delete(doc(db, 'notifications', id)));
  await batch.commit();
}

/* ---------------- Follow ---------------- */

export const followDocId = (followerId, followingId) => `${followerId}_${followingId}`;

export async function followUser(me, targetId) {
  if (!me?.uid || !targetId || me.uid === targetId) return;
  const ref = doc(db, 'follows', followDocId(me.uid, targetId));
  const snap = await getDoc(ref);
  if (snap.exists()) return;
  await setDoc(ref, { followerId: me.uid, followingId: targetId, createdAt: serverTimestamp() });
  await createNotification({ toUserId: targetId, from: me, type: 'follow' });
}

export async function unfollowUser(myUid, targetId) {
  if (!myUid || !targetId) return;
  await deleteDoc(doc(db, 'follows', followDocId(myUid, targetId)));
}

/* ---------------- Events: invite / join ---------------- */

export async function sendEventInvites(me, event, userIds) {
  if (!me?.uid || !event?.id || !userIds.length) return;
  const batch = writeBatch(db);
  userIds.forEach((toUserId) => {
    const ref = doc(collection(db, 'notifications'));
    batch.set(ref, {
      toUserId,
      fromUserId: me.uid,
      fromName: me.fullName,
      fromAvatar: me.avatar,
      type: 'invite',
      eventId: event.id,
      eventTitle: event.title || 'Event',
      status: 'pending',
      read: false,
      createdAt: serverTimestamp(),
    });
  });
  await batch.commit();
}

// Thêm người dùng vào danh sách tham gia sự kiện (không cộng trùng)
export async function joinEvent(eventId, uid) {
  const eventRef = doc(db, 'events', eventId);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(eventRef);
    if (!snap.exists()) throw new Error('Sự kiện không còn tồn tại');
    const data = snap.data();
    const attendees = Array.isArray(data.attendees) ? data.attendees : [];
    if (attendees.includes(uid)) return { event: { id: snap.id, ...data }, joined: false };
    tx.update(eventRef, { attendees: arrayUnion(uid), goingCount: increment(1) });
    return { event: { id: snap.id, ...data }, joined: true };
  });
}

export async function respondToInvite(notification, accept, me) {
  const ref = doc(db, 'notifications', notification.id);
  if (!accept) {
    await updateDoc(ref, { status: 'rejected', read: true });
    return;
  }
  let eventInfo = null;
  if (notification.eventId) {
    const result = await joinEvent(notification.eventId, me.uid);
    eventInfo = result.event;
    if (result.joined && eventInfo.organizerId) {
      await createNotification({
        toUserId: eventInfo.organizerId,
        from: me,
        type: 'join',
        event: { id: eventInfo.id, title: eventInfo.title },
      });
    }
  }
  await updateDoc(ref, { status: 'accepted', read: true });
}

/* ---------------- Reviews ---------------- */

export const reviewDocId = (organizerId, reviewerId) => `${organizerId}_${reviewerId}`;

export async function saveReview(organizerId, me, rating, comment) {
  const ref = doc(db, 'reviews', reviewDocId(organizerId, me.uid));
  const existing = await getDoc(ref);
  await setDoc(ref, {
    organizerId,
    reviewerId: me.uid,
    reviewerName: me.fullName,
    reviewerAvatar: me.avatar,
    rating,
    comment: comment.trim(),
    createdAt: existing.exists() ? existing.data().createdAt : serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  if (!existing.exists()) {
    await createNotification({ toUserId: organizerId, from: me, type: 'review', extra: { rating } });
  }
}

/* ---------------- Share ---------------- */

export function buildEventShare(event) {
  const url = event?.id ? `${SHARE_BASE_URL}/events/${event.id}` : SHARE_BASE_URL;
  const lines = [event?.title || 'EventHub event'];
  if (event?.date) lines.push(`📅 ${event.date}${event.time ? ` · ${event.time}` : ''}`);
  if (event?.location) lines.push(`📍 ${event.location}`);
  lines.push(url);
  return { title: event?.title || 'EventHub', message: lines.join('\n'), url };
}

export function buildProfileShare(profile) {
  const url = `${SHARE_BASE_URL}/users/${profile?.uid || ''}`;
  return {
    title: profile?.fullName || 'EventHub',
    message: `Follow ${profile?.fullName || 'this organizer'} on EventHub\n${url}`,
    url,
  };
}

export function buildAppInviteShare(me) {
  const url = `${SHARE_BASE_URL}/invite/${me?.uid || ''}`;
  return {
    title: 'EventHub',
    message: `${me?.fullName || 'Your friend'} invites you to join EventHub and get $20 for your ticket!\n${url}`,
    url,
  };
}

/* ---------------- Settings ---------------- */

export async function updateUserSettings(uid, patch) {
  if (!uid) return;
  await setDoc(
    doc(db, 'users', uid),
    { settings: patch, updatedAt: serverTimestamp() },
    { merge: true }
  );
}
