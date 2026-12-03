import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCurrentUserProfile, useNotifications } from '../../hooks/useFirestore';
import {
  markNotificationsRead,
  deleteNotifications,
  respondToInvite,
} from '../../services/socialService';
import { ScreenHeader } from '../../components/profile/ProfileParts';
import { timeAgo } from '../../utils/time';

// Nội dung hiển thị theo loại thông báo
function describe(n) {
  switch (n.type) {
    case 'invite':
      return `Invite ${n.eventTitle || 'you to an event'}`;
    case 'follow':
      return 'Started following you';
    case 'join':
      return `Join your Event ${n.eventTitle || ''}`.trim();
    case 'review':
      return `Reviewed you ${n.rating ? `${n.rating}★` : ''}`.trim();
    case 'like':
      return 'Like your events';
    default:
      return n.message || '';
  }
}

export default function NotificationScreen({ navigation }) {
  const { user, profile, loading: authLoading } = useCurrentUserProfile();
  const { notifications, loading } = useNotifications(user?.uid);
  const [processingId, setProcessingId] = useState(null);

  // Đang mở màn hình => đánh dấu đã đọc (kể cả thông báo mới đến realtime)
  useEffect(() => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    if (unreadIds.length) {
      markNotificationsRead(unreadIds).catch((e) => console.warn('mark read', e?.message));
    }
  }, [notifications]);

  const handleRespond = async (item, accept) => {
    setProcessingId(item.id);
    try {
      await respondToInvite(item, accept, profile);
    } catch (error) {
      Alert.alert('Lỗi', error?.message || 'Không thể xử lý lời mời.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleMenu = () => {
    if (!notifications.length) return;
    Alert.alert('Notification', undefined, [
      {
        text: 'Xoá tất cả thông báo',
        style: 'destructive',
        onPress: () =>
          deleteNotifications(notifications.map((n) => n.id)).catch(() =>
            Alert.alert('Lỗi', 'Không thể xoá thông báo.')
          ),
      },
      { text: 'Huỷ', style: 'cancel' },
    ]);
  };

  const openItem = (item) => {
    if (item.type === 'follow' || item.type === 'review') {
      navigation.navigate('OrganizerProfile', {
        userId: item.fromUserId,
        initialTab: item.type === 'review' ? 'reviews' : 'about',
      });
    } else if (item.eventId) {
      navigation.navigate('EventDetails', { eventId: item.eventId });
    }
  };

  const renderItem = ({ item }) => {
    const isPendingInvite = item.type === 'invite' && item.status === 'pending';
    const busy = processingId === item.id;
    return (
      <TouchableOpacity style={styles.item} activeOpacity={0.7} onPress={() => openItem(item)}>
        <TouchableOpacity
          onPress={() => navigation.navigate('OrganizerProfile', { userId: item.fromUserId })}
        >
          <Image source={{ uri: item.fromAvatar }} style={styles.avatar} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <View style={styles.itemTop}>
            <Text style={styles.message}>
              <Text style={styles.name}>{item.fromName} </Text>
              {describe(item)}
            </Text>
            <Text style={styles.time}>{timeAgo(item.createdAt)}</Text>
          </View>

          {isPendingInvite && (
            <View style={styles.btnRow}>
              <TouchableOpacity
                style={styles.rejectBtn}
                disabled={busy}
                onPress={() => handleRespond(item, false)}
              >
                <Text style={styles.rejectText}>Reject</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.acceptBtn}
                disabled={busy}
                onPress={() => handleRespond(item, true)}
              >
                {busy ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.acceptText}>Accept</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
          {item.type === 'invite' && item.status === 'accepted' && (
            <Text style={[styles.statusText, { color: '#29D697' }]}>✓ Accepted</Text>
          )}
          {item.type === 'invite' && item.status === 'rejected' && (
            <Text style={[styles.statusText, { color: '#9D9898' }]}>Rejected</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.bellWrap}>
        <View style={styles.bellCircle}>
          <Ionicons name="notifications-outline" size={70} color="#D6D9F5" />
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>0</Text>
        </View>
      </View>
      <Text style={styles.emptyTitle}>No Notifications!</Text>
      <Text style={styles.emptySub}>
        {user ? 'Lời mời, lượt theo dõi và đánh giá mới sẽ xuất hiện tại đây.' : 'Đăng nhập để nhận thông báo.'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Notification"
        onBack={() => navigation.goBack()}
        rightIcon="ellipsis-vertical"
        onRightPress={handleMenu}
      />
      {authLoading || loading ? (
        <ActivityIndicator size="large" color="#5669FF" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[styles.list, !notifications.length && { flex: 1 }]}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  list: { paddingHorizontal: 24, paddingBottom: 30 },
  item: { flexDirection: 'row', paddingVertical: 14 },
  avatar: { width: 45, height: 45, borderRadius: 23, marginRight: 14, backgroundColor: '#EEE' },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between' },
  message: { flex: 1, fontSize: 14, color: '#3C3E56', lineHeight: 21, marginRight: 8 },
  name: { fontWeight: '600', color: '#120D26' },
  time: { fontSize: 12, color: '#3C3E56', opacity: 0.6 },
  btnRow: { flexDirection: 'row', marginTop: 10 },
  rejectBtn: {
    width: 104,
    height: 36,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#EEEEEE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rejectText: { color: '#706E8F', fontSize: 14 },
  acceptBtn: {
    width: 104,
    height: 36,
    borderRadius: 7,
    backgroundColor: '#5669FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptText: { color: '#FFF', fontSize: 14 },
  statusText: { fontSize: 13, marginTop: 6, fontWeight: '500' },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  bellWrap: { marginBottom: 30 },
  bellCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F7F8FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badge: {
    position: 'absolute',
    right: 4,
    bottom: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#5669FF',
    borderWidth: 3,
    borderColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: { color: '#FFF', fontWeight: 'bold', fontSize: 13 },
  emptyTitle: { fontSize: 18, fontWeight: '500', color: '#344B67', marginBottom: 10 },
  emptySub: { fontSize: 15, color: '#344B67', opacity: 0.6, textAlign: 'center', lineHeight: 24, paddingHorizontal: 30 },
});
