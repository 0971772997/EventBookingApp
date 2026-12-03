import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useConversations, useCurrentUserProfile, useUsers } from '../../hooks/useFirestore';
import { otherParticipantId } from '../../services/chatService';
import { defaultAvatar } from '../../services/socialService';
import { ScreenHeader } from '../../components/profile/ProfileParts';
import { timeAgo } from '../../utils/time';

const PRIMARY = '#5669FF';

export default function MessageListScreen({ navigation }) {
  const { user, loading: authLoading } = useCurrentUserProfile();
  const { conversations, loading } = useConversations(user?.uid);
  const [search, setSearch] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const { users } = useUsers(pickerVisible);
  const [pickerSearch, setPickerSearch] = useState('');

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations
      .map((c) => {
        const otherId = otherParticipantId(c, user?.uid);
        const info = c.users?.[otherId] || {};
        return {
          ...c,
          otherId,
          name: info.fullName || 'User',
          avatar: info.avatar || defaultAvatar(otherId),
          unreadCount: Number(c.unread?.[user?.uid]) || 0,
        };
      })
      .filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [conversations, search, user?.uid]);

  const pickerUsers = useMemo(() => {
    const q = pickerSearch.trim().toLowerCase();
    return users
      .filter((u) => u.uid !== user?.uid)
      .filter((u) => !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  }, [users, pickerSearch, user?.uid]);

  const openChat = (other) => {
    setPickerVisible(false);
    navigation.navigate('Chat', { userId: other.uid, name: other.fullName, avatar: other.avatar });
  };

  const renderItem = ({ item }) => {
    const mine = item.lastSenderId === user?.uid;
    return (
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        onPress={() =>
          navigation.navigate('Chat', { userId: item.otherId, name: item.name, avatar: item.avatar })
        }
      >
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <View style={styles.rowTop}>
            <Text style={styles.name} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[styles.time, item.unreadCount > 0 && { color: PRIMARY }]}>
              {timeAgo(item.updatedAt)}
            </Text>
          </View>
          <View style={styles.rowBottom}>
            <Text
              style={[styles.preview, item.unreadCount > 0 && styles.previewUnread]}
              numberOfLines={1}
            >
              {mine ? 'You: ' : ''}
              {item.lastMessage}
            </Text>
            {item.unreadCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{item.unreadCount > 99 ? '99+' : item.unreadCount}</Text>
              </View>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyCircle}>
        <Ionicons name="chatbubbles-outline" size={64} color="#D6D9F5" />
      </View>
      <Text style={styles.emptyTitle}>No Messages!</Text>
      <Text style={styles.emptySub}>
        {user
          ? 'Bắt đầu trò chuyện với nhà tổ chức hoặc bạn bè bằng nút bên dưới.'
          : 'Đăng nhập để nhắn tin.'}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        title="Messages"
        onBack={() => navigation.goBack()}
        rightIcon="create-outline"
        onRightPress={() => user && setPickerVisible(true)}
      />

      <View style={styles.searchBox}>
        <Ionicons name="search" size={20} color={PRIMARY} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search..."
          placeholderTextColor="#9D9898"
          style={styles.searchInput}
        />
      </View>

      {authLoading || loading ? (
        <ActivityIndicator size="large" color={PRIMARY} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={rows}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[styles.list, !rows.length && { flex: 1 }]}
        />
      )}

      {!!user && (
        <TouchableOpacity style={styles.fab} onPress={() => setPickerVisible(true)}>
          <Ionicons name="add" size={28} color="#FFF" />
        </TouchableOpacity>
      )}

      {/* Chọn người để bắt đầu trò chuyện */}
      <Modal
        visible={pickerVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>New Message</Text>
            <View style={[styles.searchBox, { marginHorizontal: 0 }]}>
              <Ionicons name="search" size={20} color={PRIMARY} />
              <TextInput
                value={pickerSearch}
                onChangeText={setPickerSearch}
                placeholder="Search people..."
                placeholderTextColor="#9D9898"
                style={styles.searchInput}
              />
            </View>
            <FlatList
              data={pickerUsers}
              keyExtractor={(u) => u.uid}
              style={{ maxHeight: 380 }}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.pickRow} onPress={() => openChat(item)}>
                  <Image source={{ uri: item.avatar }} style={styles.pickAvatar} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{item.fullName}</Text>
                    {!!item.email && <Text style={styles.pickEmail}>{item.email}</Text>}
                  </View>
                  <Ionicons name="chatbubble-ellipses-outline" size={20} color={PRIMARY} />
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={[styles.emptySub, { marginTop: 20 }]}>Không tìm thấy người dùng.</Text>
              }
            />
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setPickerVisible(false)}>
              <Text style={styles.cancelText}>CANCEL</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 8,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4DFDF',
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#120D26' },
  list: { paddingHorizontal: 24, paddingBottom: 100 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, marginRight: 14, backgroundColor: '#EEE' },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowBottom: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  name: { flex: 1, fontSize: 16, fontWeight: '600', color: '#120D26', marginRight: 8 },
  time: { fontSize: 12, color: '#9D9898' },
  preview: { flex: 1, fontSize: 14, color: '#747688' },
  previewUnread: { color: '#120D26', fontWeight: '600' },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  badgeText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 34,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: PRIMARY,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  emptyCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#F7F8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 28,
  },
  emptyTitle: { fontSize: 18, fontWeight: '500', color: '#344B67', marginBottom: 10 },
  emptySub: {
    fontSize: 15,
    color: '#344B67',
    opacity: 0.6,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 30,
  },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 26,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#B2B2B2',
    marginVertical: 10,
  },
  sheetTitle: { fontSize: 22, fontWeight: '500', color: '#120D26', marginBottom: 16 },
  pickRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  pickAvatar: { width: 42, height: 42, borderRadius: 21, marginRight: 12, backgroundColor: '#EEE' },
  pickEmail: { fontSize: 12, color: '#747688', marginTop: 2 },
  cancelBtn: {
    marginTop: 16,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#ECEBEB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: { fontSize: 16, color: '#747688', fontWeight: '500', letterSpacing: 1 },
});
