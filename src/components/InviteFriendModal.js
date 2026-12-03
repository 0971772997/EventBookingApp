import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
  TextInput,
  FlatList,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  useUsers,
  useFollowerCountsMap,
  useInvitedUserIds,
  useMyFollowingIds,
} from '../hooks/useFirestore';
import { sendEventInvites } from '../services/socialService';
import { formatCount } from '../utils/time';

const { height } = Dimensions.get('window');

// Bottom sheet "Invite Friend": chọn nhiều người và gửi lời mời realtime
export default function InviteFriendModal({ visible, onClose, event, currentUser }) {
  const { users, loading } = useUsers(visible);
  const followerCounts = useFollowerCountsMap(visible);
  const invitedIds = useInvitedUserIds(visible ? currentUser?.uid : null, event?.id);
  const followingIds = useMyFollowingIds(visible ? currentUser?.uid : null);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!visible) {
      setSelected([]);
      setSearch('');
    }
  }, [visible]);

  const attendees = Array.isArray(event?.attendees) ? event.attendees : [];

  const list = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return users
      .filter((u) => u.uid !== currentUser?.uid)
      .filter(
        (u) =>
          !keyword ||
          u.fullName.toLowerCase().includes(keyword) ||
          u.email.toLowerCase().includes(keyword)
      )
      .sort((a, b) => {
        // người mình đang follow lên đầu
        const fa = followingIds.includes(a.uid) ? 0 : 1;
        const fb = followingIds.includes(b.uid) ? 0 : 1;
        return fa - fb || a.fullName.localeCompare(b.fullName);
      });
  }, [users, search, currentUser?.uid, followingIds]);

  const toggle = (uid) =>
    setSelected((prev) => (prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]));

  const handleInvite = async () => {
    if (!selected.length) {
      Alert.alert('Thông báo', 'Hãy chọn ít nhất một người bạn để mời.');
      return;
    }
    setSending(true);
    try {
      await sendEventInvites(currentUser, event, selected);
      Alert.alert('Thành công', `Đã gửi lời mời tới ${selected.length} người.`);
      onClose();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể gửi lời mời. Vui lòng thử lại!');
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item }) => {
    const isGoing = attendees.includes(item.uid);
    const isInvited = invitedIds.includes(item.uid);
    const disabled = isGoing || isInvited;
    const checked = selected.includes(item.uid);
    return (
      <TouchableOpacity
        style={styles.row}
        activeOpacity={0.7}
        disabled={disabled}
        onPress={() => toggle(item.uid)}
      >
        <Image source={{ uri: item.avatar }} style={styles.avatar} />
        <View style={{ flex: 1 }}>
          <Text style={styles.name} numberOfLines={1}>
            {item.fullName}
          </Text>
          <Text style={styles.followers}>{formatCount(followerCounts[item.uid] || 0)} Followers</Text>
        </View>
        {disabled ? (
          <Text style={styles.statusText}>{isGoing ? 'Going' : 'Invited'}</Text>
        ) : (
          <View style={[styles.check, checked && styles.checkActive]}>
            <Ionicons name="checkmark" size={13} color={checked ? '#FFF' : '#D9D9D9'} />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>Invite Friend</Text>

          <View style={styles.searchBox}>
            <TextInput
              placeholder="Search"
              placeholderTextColor="#B0B0B0"
              value={search}
              onChangeText={setSearch}
              style={styles.searchInput}
            />
            <Ionicons name="search" size={20} color="#5669FF" />
          </View>

          {loading ? (
            <ActivityIndicator color="#5669FF" style={{ marginTop: 30 }} />
          ) : (
            <FlatList
              data={list}
              keyExtractor={(item) => item.uid}
              renderItem={renderItem}
              contentContainerStyle={{ paddingBottom: 110 }}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={<Text style={styles.empty}>Không tìm thấy người dùng nào.</Text>}
            />
          )}

          <TouchableOpacity
            style={[styles.inviteBtn, (!selected.length || sending) && { opacity: 0.7 }]}
            onPress={handleInvite}
            disabled={sending}
            activeOpacity={0.85}
          >
            {sending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.inviteText}>
                  INVITE{selected.length ? ` (${selected.length})` : ''}
                </Text>
                <View style={styles.arrowCircle}>
                  <Ionicons name="arrow-forward" size={16} color="#FFF" />
                </View>
              </>
            )}
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    height: height * 0.85,
    backgroundColor: '#FFF',
    borderTopLeftRadius: 38,
    borderTopRightRadius: 38,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  handle: {
    alignSelf: 'center',
    width: 34,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E5E5E5',
    marginBottom: 16,
  },
  title: { fontSize: 22, fontWeight: '500', color: '#120D26', marginBottom: 16 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EEEEEE',
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 48,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#120D26' },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, marginRight: 14, backgroundColor: '#EEE' },
  name: { fontSize: 15, fontWeight: '500', color: '#120D26' },
  followers: { fontSize: 12, color: '#ADAFBB', marginTop: 2 },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#E5E5E5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkActive: { backgroundColor: '#5669FF', borderColor: '#5669FF' },
  statusText: { fontSize: 12, color: '#5669FF', fontWeight: '500' },
  empty: { textAlign: 'center', color: '#9D9898', marginTop: 30 },
  inviteBtn: {
    position: 'absolute',
    left: 50,
    right: 50,
    bottom: 34,
    height: 56,
    backgroundColor: '#5669FF',
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  inviteText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
  arrowCircle: {
    position: 'absolute',
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#3D56F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
