import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { collection, doc, onSnapshot, query, where } from 'firebase/firestore';
import { auth, db } from '../config/firebaseConfig';
import { ensureUserProfile, followDocId, normalizeUser } from '../services/socialService';
import { toMillis } from '../utils/time';

const snapData = (d) => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) });
const byNewest = (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt);
const logError = (label) => (error) => console.warn(`[Firestore] ${label}:`, error?.message);

// Người dùng đang đăng nhập (theo dõi thay đổi đăng nhập/đăng xuất)
export function useAuthUser() {
  const [user, setUser] = useState(auth.currentUser);
  const [initializing, setInitializing] = useState(!auth.currentUser);
  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        setUser(u);
        setInitializing(false);
      }),
    []
  );
  return { user, initializing };
}

// Hồ sơ realtime của một người dùng bất kỳ
export function useUserProfile(uid) {
  const [state, setState] = useState({ profile: null, loading: !!uid, exists: false });
  useEffect(() => {
    if (!uid) {
      setState({ profile: null, loading: false, exists: false });
      return undefined;
    }
    setState((s) => ({ ...s, loading: true }));
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) =>
        setState({
          profile: snap.exists() ? normalizeUser({ uid, ...snap.data() }) : null,
          loading: false,
          exists: snap.exists(),
        }),
      (error) => {
        logError('user profile')(error);
        setState({ profile: null, loading: false, exists: false });
      }
    );
  }, [uid]);
  return state;
}

// Hồ sơ của chính mình (tự tạo document nếu chưa có)
export function useCurrentUserProfile() {
  const { user, initializing } = useAuthUser();
  const { profile, loading, exists } = useUserProfile(user?.uid);

  useEffect(() => {
    if (user && !loading && !exists) {
      ensureUserProfile(user).catch(logError('ensure profile'));
    }
  }, [user, loading, exists]);

  const merged = useMemo(() => {
    if (profile) return profile;
    if (!user) return null;
    return normalizeUser({
      uid: user.uid,
      email: user.email,
      fullName: user.displayName,
      avatar: user.photoURL,
    });
  }, [profile, user]);

  return { user, profile: merged, loading: initializing || (!!user && loading) };
}

// Số người theo dõi / đang theo dõi (đếm realtime từ collection follows)
export function useFollowCounts(uid) {
  const [counts, setCounts] = useState({ followers: 0, following: 0 });
  useEffect(() => {
    if (!uid) return undefined;
    const follows = collection(db, 'follows');
    const unsubFollowers = onSnapshot(
      query(follows, where('followingId', '==', uid)),
      (s) => setCounts((c) => ({ ...c, followers: s.size })),
      logError('followers')
    );
    const unsubFollowing = onSnapshot(
      query(follows, where('followerId', '==', uid)),
      (s) => setCounts((c) => ({ ...c, following: s.size })),
      logError('following')
    );
    return () => {
      unsubFollowers();
      unsubFollowing();
    };
  }, [uid]);
  return counts;
}

export function useIsFollowing(myUid, targetUid) {
  const [isFollowing, setIsFollowing] = useState(false);
  useEffect(() => {
    if (!myUid || !targetUid || myUid === targetUid) {
      setIsFollowing(false);
      return undefined;
    }
    return onSnapshot(
      doc(db, 'follows', followDocId(myUid, targetUid)),
      (snap) => setIsFollowing(snap.exists()),
      logError('is following')
    );
  }, [myUid, targetUid]);
  return isFollowing;
}

// Map { uid: số followers } cho danh sách mời bạn bè
export function useFollowerCountsMap(enabled) {
  const [map, setMap] = useState({});
  useEffect(() => {
    if (!enabled) return undefined;
    return onSnapshot(
      collection(db, 'follows'),
      (s) => {
        const next = {};
        s.forEach((d) => {
          const id = d.data().followingId;
          next[id] = (next[id] || 0) + 1;
        });
        setMap(next);
      },
      logError('follower map')
    );
  }, [enabled]);
  return map;
}

export function useMyFollowingIds(uid) {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(
      query(collection(db, 'follows'), where('followerId', '==', uid)),
      (s) => setIds(s.docs.map((d) => d.data().followingId)),
      logError('following ids')
    );
  }, [uid]);
  return ids;
}

export function useUsers(enabled) {
  const [state, setState] = useState({ users: [], loading: true });
  useEffect(() => {
    if (!enabled) return undefined;
    return onSnapshot(
      collection(db, 'users'),
      (s) =>
        setState({
          users: s.docs.map((d) => normalizeUser({ uid: d.id, ...d.data() })),
          loading: false,
        }),
      (error) => {
        logError('users')(error);
        setState({ users: [], loading: false });
      }
    );
  }, [enabled]);
  return state;
}

// Những người mình đã mời vào sự kiện
export function useInvitedUserIds(myUid, eventId) {
  const [ids, setIds] = useState([]);
  useEffect(() => {
    if (!myUid || !eventId) {
      setIds([]);
      return undefined;
    }
    return onSnapshot(
      query(
        collection(db, 'notifications'),
        where('fromUserId', '==', myUid),
        where('eventId', '==', eventId),
        where('type', '==', 'invite')
      ),
      (s) => setIds(s.docs.map((d) => d.data().toUserId)),
      logError('invited ids')
    );
  }, [myUid, eventId]);
  return ids;
}

export function useNotifications(uid) {
  const [state, setState] = useState({ notifications: [], loading: !!uid });
  useEffect(() => {
    if (!uid) {
      setState({ notifications: [], loading: false });
      return undefined;
    }
    return onSnapshot(
      query(collection(db, 'notifications'), where('toUserId', '==', uid)),
      (s) => setState({ notifications: s.docs.map(snapData).sort(byNewest), loading: false }),
      (error) => {
        logError('notifications')(error);
        setState({ notifications: [], loading: false });
      }
    );
  }, [uid]);
  return state;
}

export function useUnreadNotificationCount(uid) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!uid) {
      setCount(0);
      return undefined;
    }
    return onSnapshot(
      query(
        collection(db, 'notifications'),
        where('toUserId', '==', uid),
        where('read', '==', false)
      ),
      (s) => setCount(s.size),
      logError('unread count')
    );
  }, [uid]);
  return count;
}

export function useOrganizerEvents(organizerId) {
  const [state, setState] = useState({ events: [], loading: !!organizerId });
  useEffect(() => {
    if (!organizerId) {
      setState({ events: [], loading: false });
      return undefined;
    }
    return onSnapshot(
      query(collection(db, 'events'), where('organizerId', '==', organizerId)),
      (s) => setState({ events: s.docs.map(snapData).sort(byNewest), loading: false }),
      (error) => {
        logError('organizer events')(error);
        setState({ events: [], loading: false });
      }
    );
  }, [organizerId]);
  return state;
}

export function useReviews(organizerId) {
  const [state, setState] = useState({ reviews: [], loading: !!organizerId });
  useEffect(() => {
    if (!organizerId) {
      setState({ reviews: [], loading: false });
      return undefined;
    }
    return onSnapshot(
      query(collection(db, 'reviews'), where('organizerId', '==', organizerId)),
      (s) => setState({ reviews: s.docs.map(snapData).sort(byNewest), loading: false }),
      (error) => {
        logError('reviews')(error);
        setState({ reviews: [], loading: false });
      }
    );
  }, [organizerId]);
  return state;
}

// Theo dõi realtime 1 sự kiện (số người tham gia, thông tin cập nhật)
export function useEvent(eventId, initial) {
  const [event, setEvent] = useState(initial || null);
  useEffect(() => {
    if (!eventId) return undefined;
    return onSnapshot(
      doc(db, 'events', eventId),
      (snap) => {
        if (snap.exists()) setEvent(snapData(snap));
      },
      logError('event')
    );
  }, [eventId]);
  return event;
}

/* ---------------- Tất cả sự kiện (Calendar) ---------------- */

export function useAllEvents() {
  const [state, setState] = useState({ events: [], loading: true });
  useEffect(
    () =>
      onSnapshot(
        collection(db, 'events'),
        (s) => setState({ events: s.docs.map(snapData), loading: false }),
        (error) => {
          logError('all events')(error);
          setState({ events: [], loading: false });
        }
      ),
    []
  );
  return state;
}

/* ---------------- Nhắn tin ---------------- */

export function useConversations(uid) {
  const [state, setState] = useState({ conversations: [], loading: !!uid });
  useEffect(() => {
    if (!uid) {
      setState({ conversations: [], loading: false });
      return undefined;
    }
    return onSnapshot(
      query(collection(db, 'conversations'), where('participants', 'array-contains', uid)),
      (s) =>
        setState({
          conversations: s.docs
            .map(snapData)
            .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt)),
          loading: false,
        }),
      (error) => {
        logError('conversations')(error);
        setState({ conversations: [], loading: false });
      }
    );
  }, [uid]);
  return state;
}

export function useUnreadMessageCount(uid) {
  const { conversations } = useConversations(uid);
  return conversations.reduce((sum, c) => sum + (Number(c.unread?.[uid]) || 0), 0);
}

export function useMessages(cid) {
  const [state, setState] = useState({ messages: [], loading: !!cid });
  useEffect(() => {
    if (!cid) {
      setState({ messages: [], loading: false });
      return undefined;
    }
    return onSnapshot(
      collection(db, 'conversations', cid, 'messages'),
      (s) =>
        setState({
          // Mới nhất trước (dùng cho FlatList inverted)
          messages: s.docs.map(snapData).sort(byNewest),
          loading: false,
        }),
      (error) => {
        logError('messages')(error);
        setState({ messages: [], loading: false });
      }
    );
  }, [cid]);
  return state;
}

/* ---------------- Bookmark ---------------- */

export function useBookmarks(uid) {
  const [state, setState] = useState({ bookmarks: [], loading: !!uid });
  useEffect(() => {
    if (!uid) {
      setState({ bookmarks: [], loading: false });
      return undefined;
    }
    return onSnapshot(
      collection(db, 'users', uid, 'bookmarks'),
      (s) => setState({ bookmarks: s.docs.map(snapData).sort(byNewest), loading: false }),
      (error) => {
        logError('bookmarks')(error);
        setState({ bookmarks: [], loading: false });
      }
    );
  }, [uid]);
  return state;
}

export function useIsBookmarked(uid, eventId) {
  const [value, setValue] = useState(false);
  useEffect(() => {
    if (!uid || !eventId) {
      setValue(false);
      return undefined;
    }
    return onSnapshot(
      doc(db, 'users', uid, 'bookmarks', eventId),
      (snap) => setValue(snap.exists()),
      logError('is bookmarked')
    );
  }, [uid, eventId]);
  return value;
}

/* ---------------- Cài đặt người dùng ---------------- */

export const DEFAULT_SETTINGS = {
  pushNotifications: true,
  messageNotifications: true,
  eventReminders: true,
};

export function useUserSettings(uid) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(
      doc(db, 'users', uid),
      (snap) => setSettings({ ...DEFAULT_SETTINGS, ...(snap.data()?.settings || {}) }),
      logError('settings')
    );
  }, [uid]);
  return settings;
}
