import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCurrentUserProfile, useMessages, useUserProfile } from '../../hooks/useFirestore';
import { conversationId, markConversationRead, sendMessage } from '../../services/chatService';
import { defaultAvatar } from '../../services/socialService';
import { toDate } from '../../utils/time';

const PRIMARY = '#5669FF';

function clock(value) {
  const d = toDate(value);
  if (!d) return '';
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

function dayLabel(value) {
  const d = toDate(value);
  if (!d) return 'Today';
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function ChatScreen({ route, navigation }) {
  const { userId, name, avatar } = route?.params || {};
  const { user, profile: me } = useCurrentUserProfile();
  const { profile: other } = useUserProfile(userId);
  const cid = user?.uid && userId ? conversationId(user.uid, userId) : null;
  const { messages, loading } = useMessages(cid);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const otherName = other?.fullName || name || 'User';
  const otherAvatar = other?.avatar || avatar || defaultAvatar(userId);

  // Đang mở cuộc trò chuyện -> tin mới đến realtime cũng được đánh dấu đã đọc
  useEffect(() => {
    if (cid && user?.uid) markConversationRead(cid, user.uid);
  }, [cid, user?.uid, messages.length]);

  const handleSend = async () => {
    const body = text.trim();
    if (!body || sending) return;
    if (!user) return Alert.alert('Thông báo', 'Bạn cần đăng nhập để nhắn tin.');
    setSending(true);
    setText('');
    try {
      await sendMessage(me, { uid: userId, fullName: otherName, avatar: otherAvatar }, body);
    } catch (error) {
      setText(body);
      Alert.alert('Lỗi', 'Không gửi được tin nhắn. Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  };

  const renderItem = ({ item, index }) => {
    const mine = item.senderId === user?.uid;
    // Danh sách đảo ngược: phần tử kế tiếp là tin cũ hơn
    const older = messages[index + 1];
    const showDay = !older || dayLabel(older.createdAt) !== dayLabel(item.createdAt);
    return (
      <View>
        {showDay && <Text style={styles.dayLabel}>{dayLabel(item.createdAt)}</Text>}
        <View style={[styles.msgRow, mine ? styles.msgRowMine : styles.msgRowOther]}>
          {!mine && <Image source={{ uri: otherAvatar }} style={styles.msgAvatar} />}
          <View style={[styles.bubble, mine ? styles.bubbleMine : styles.bubbleOther]}>
            <Text style={[styles.msgText, mine && { color: '#FFF' }]}>{item.text}</Text>
            <Text style={[styles.msgTime, mine && { color: 'rgba(255,255,255,0.7)' }]}>
              {clock(item.createdAt)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color="#120D26" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerUser}
          activeOpacity={0.7}
          onPress={() => navigation.navigate('OrganizerProfile', { userId })}
        >
          <Image source={{ uri: otherAvatar }} style={styles.headerAvatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.headerName} numberOfLines={1}>
              {otherName}
            </Text>
            <Text style={styles.headerSub}>Tap to view profile</Text>
          </View>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {loading ? (
          <ActivityIndicator size="large" color={PRIMARY} style={{ flex: 1 }} />
        ) : (
          <FlatList
            data={messages}
            inverted={messages.length > 0}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            contentContainerStyle={[styles.list, !messages.length && styles.listEmpty]}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Image source={{ uri: otherAvatar }} style={styles.emptyAvatar} />
                <Text style={styles.emptyName}>{otherName}</Text>
                <Text style={styles.emptySub}>Gửi lời chào để bắt đầu cuộc trò chuyện 👋</Text>
              </View>
            }
          />
        )}

        {/* Input */}
        <View style={styles.inputBar}>
          <View style={styles.inputBox}>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Type a message..."
              placeholderTextColor="#9D9898"
              style={styles.input}
              multiline
            />
          </View>
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && { opacity: 0.5 }]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
          >
            <Ionicons name="send" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  headerUser: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 14 },
  headerAvatar: { width: 42, height: 42, borderRadius: 21, marginRight: 12, backgroundColor: '#EEE' },
  headerName: { fontSize: 17, fontWeight: '600', color: '#120D26' },
  headerSub: { fontSize: 12, color: '#747688', marginTop: 2 },
  list: { paddingHorizontal: 16, paddingVertical: 12 },
  listEmpty: { flex: 1, justifyContent: 'center' },
  dayLabel: {
    alignSelf: 'center',
    fontSize: 12,
    color: '#747688',
    backgroundColor: '#F3F4FF',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    marginVertical: 10,
    overflow: 'hidden',
  },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', marginVertical: 3 },
  msgRowMine: { justifyContent: 'flex-end' },
  msgRowOther: { justifyContent: 'flex-start' },
  msgAvatar: { width: 28, height: 28, borderRadius: 14, marginRight: 8, backgroundColor: '#EEE' },
  bubble: { maxWidth: '75%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18 },
  bubbleMine: { backgroundColor: PRIMARY, borderBottomRightRadius: 4 },
  bubbleOther: { backgroundColor: '#F3F4FF', borderBottomLeftRadius: 4 },
  msgText: { fontSize: 15, color: '#120D26', lineHeight: 21 },
  msgTime: { fontSize: 10, color: '#9D9898', marginTop: 3, alignSelf: 'flex-end' },
  emptyWrap: { alignItems: 'center' },
  emptyAvatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 12, backgroundColor: '#EEE' },
  emptyName: { fontSize: 18, fontWeight: '600', color: '#120D26' },
  emptySub: { fontSize: 14, color: '#747688', marginTop: 6 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  inputBox: {
    flex: 1,
    minHeight: 46,
    maxHeight: 120,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#E4DFDF',
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  input: { fontSize: 15, color: '#120D26', paddingVertical: Platform.OS === 'ios' ? 12 : 8 },
  sendBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
});
