import React from 'react';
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
import { useBookmarks, useCurrentUserProfile } from '../../hooks/useFirestore';
import { removeBookmark } from '../../services/chatService';
import { ScreenHeader } from '../../components/profile/ProfileParts';

const PRIMARY = '#5669FF';

export default function BookmarkScreen({ navigation }) {
  const { user, loading: authLoading } = useCurrentUserProfile();
  const { bookmarks, loading } = useBookmarks(user?.uid);

  const handleRemove = (item) =>
    removeBookmark(user.uid, item.id).catch(() => Alert.alert('Lỗi', 'Không thể bỏ lưu sự kiện.'));

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('EventDetails', { eventId: item.eventId || item.id })}
    >
      <Image source={{ uri: item.image || 'https://picsum.photos/200' }} style={styles.image} />
      <View style={{ flex: 1 }}>
        {!!item.date && <Text style={styles.date}>{item.date}</Text>}
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        {!!item.location && (
          <View style={styles.locRow}>
            <Ionicons name="location" size={14} color="#747688" />
            <Text style={styles.loc} numberOfLines={1}>
              {item.location}
            </Text>
          </View>
        )}
      </View>
      <TouchableOpacity onPress={() => handleRemove(item)} hitSlop={10} style={styles.bookmarkBtn}>
        <Ionicons name="bookmark" size={18} color="#EB5757" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyCircle}>
        <Ionicons name="bookmark-outline" size={64} color="#D6D9F5" />
      </View>
      <Text style={styles.emptyTitle}>No Bookmarks!</Text>
      <Text style={styles.emptySub}>
        {user
          ? 'Nhấn biểu tượng bookmark ở trang chi tiết sự kiện để lưu lại tại đây.'
          : 'Đăng nhập để lưu sự kiện.'}
      </Text>
      <TouchableOpacity style={styles.exploreBtn} onPress={() => navigation.navigate('AllEvents')}>
        <Text style={styles.exploreText}>EXPLORE EVENTS</Text>
        <View style={styles.exploreArrow}>
          <Ionicons name="arrow-forward" size={16} color="#FFF" />
        </View>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Bookmark" onBack={() => navigation.goBack()} />
      {authLoading || loading ? (
        <ActivityIndicator size="large" color={PRIMARY} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={bookmarks}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={[styles.list, !bookmarks.length && { flex: 1 }]}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  list: { paddingHorizontal: 24, paddingBottom: 30 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 8,
    marginVertical: 8,
    shadowColor: '#575C8A',
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  image: { width: 80, height: 92, borderRadius: 10, marginRight: 14, backgroundColor: '#EEE' },
  date: { fontSize: 13, color: PRIMARY, marginBottom: 4 },
  title: { fontSize: 15, fontWeight: '600', color: '#120D26' },
  locRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  loc: { flex: 1, fontSize: 13, color: '#747688', marginLeft: 4 },
  bookmarkBtn: {
    alignSelf: 'flex-start',
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#FFF1F1',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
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
  exploreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PRIMARY,
    width: 271,
    height: 58,
    borderRadius: 15,
    marginTop: 40,
  },
  exploreText: { color: '#FFF', fontSize: 16, fontWeight: '500', letterSpacing: 1 },
  exploreArrow: {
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
