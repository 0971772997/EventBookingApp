import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  useCurrentUserProfile,
  useUserProfile,
  useFollowCounts,
  useIsFollowing,
  useOrganizerEvents,
  useReviews,
} from '../../hooks/useFirestore';
import {
  followUser,
  unfollowUser,
  saveReview,
  buildProfileShare,
} from '../../services/socialService';
import {
  ScreenHeader,
  ProfileHeader,
  ExpandableText,
  InterestChips,
  OutlineButton,
  FilledButton,
  StarRating,
} from '../../components/profile/ProfileParts';
import ShareModal from '../../components/ShareModal';
import { shortDate } from '../../utils/time';

const TABS = [
  { key: 'about', label: 'ABOUT' },
  { key: 'event', label: 'EVENT' },
  { key: 'reviews', label: 'REVIEWS' },
];

export default function OrganizerProfileScreen({ navigation, route }) {
  const { userId, initialTab } = route.params || {};
  const { user, profile: me } = useCurrentUserProfile();
  const { profile, loading } = useUserProfile(userId);
  const { followers, following } = useFollowCounts(userId);
  const isFollowing = useIsFollowing(user?.uid, userId);
  const { events, loading: eventsLoading } = useOrganizerEvents(userId);
  const { reviews, loading: reviewsLoading } = useReviews(userId);

  const [tab, setTab] = useState(initialTab || 'about');
  const [busy, setBusy] = useState(false);
  const [shareVisible, setShareVisible] = useState(false);
  const [reviewVisible, setReviewVisible] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const isMe = !!user && user.uid === userId;
  const myReview = reviews.find((r) => r.reviewerId === user?.uid);
  const avgRating = useMemo(
    () => (reviews.length ? reviews.reduce((s, r) => s + (r.rating || 0), 0) / reviews.length : 0),
    [reviews]
  );

  const requireSignIn = () => {
    Alert.alert('Thông báo', 'Bạn cần đăng nhập để thực hiện chức năng này.');
  };

  const handleFollow = async () => {
    if (!user) return requireSignIn();
    setBusy(true);
    try {
      if (isFollowing) await unfollowUser(user.uid, userId);
      else await followUser(me, userId);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái theo dõi.');
    } finally {
      setBusy(false);
    }
  };

  const openReview = () => {
    if (!user) return requireSignIn();
    setRating(myReview?.rating || 5);
    setComment(myReview?.comment || '');
    setReviewVisible(true);
  };

  const submitReview = async () => {
    if (!comment.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập nội dung đánh giá.');
      return;
    }
    setSavingReview(true);
    try {
      await saveReview(userId, me, rating, comment);
      setReviewVisible(false);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể gửi đánh giá. Vui lòng thử lại!');
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#5669FF" />
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader onBack={() => navigation.goBack()} />
        <View style={styles.center}>
          <Text style={styles.emptyText}>Không tìm thấy thông tin nhà tổ chức.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const renderAbout = () => (
    <View>
      <ExpandableText text={profile.about || 'Nhà tổ chức chưa cập nhật phần giới thiệu.'} />
      {profile.interests.length > 0 && (
        <>
          <Text style={styles.subTitle}>Interest</Text>
          <InterestChips interests={profile.interests} />
        </>
      )}
    </View>
  );

  const renderEvents = () => {
    if (eventsLoading) return <ActivityIndicator color="#5669FF" style={{ marginTop: 20 }} />;
    if (!events.length) return <Text style={styles.emptyText}>Chưa có sự kiện nào.</Text>;
    return events.map((item) => (
      <TouchableOpacity
        key={item.id}
        style={styles.eventCard}
        activeOpacity={0.85}
        onPress={() => navigation.push('EventDetails', { eventData: item })}
      >
        <Image
          source={{ uri: item.image || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=600' }}
          style={styles.eventImg}
        />
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text style={styles.eventDate} numberOfLines={1}>
            {`${item.date || ''}${item.time ? ` - ${item.time}` : ''}`.toUpperCase()}
          </Text>
          <Text style={styles.eventTitle} numberOfLines={2}>
            {item.title}
          </Text>
        </View>
      </TouchableOpacity>
    ));
  };

  const renderReviews = () => (
    <View>
      <View style={styles.reviewSummary}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.avgText}>{avgRating ? avgRating.toFixed(1) : '0.0'}</Text>
            <StarRating rating={avgRating} size={16} />
          </View>
          <Text style={styles.reviewCount}>{reviews.length} reviews</Text>
        </View>
        {!isMe && (
          <TouchableOpacity style={styles.writeBtn} onPress={openReview}>
            <Text style={styles.writeText}>{myReview ? 'Edit review' : 'Write a review'}</Text>
          </TouchableOpacity>
        )}
      </View>

      {reviewsLoading ? (
        <ActivityIndicator color="#5669FF" style={{ marginTop: 20 }} />
      ) : !reviews.length ? (
        <Text style={styles.emptyText}>Chưa có đánh giá nào.</Text>
      ) : (
        reviews.map((r) => (
          <View key={r.id} style={styles.reviewItem}>
            <Image source={{ uri: r.reviewerAvatar }} style={styles.reviewAvatar} />
            <View style={{ flex: 1 }}>
              <View style={styles.reviewTop}>
                <Text style={styles.reviewName} numberOfLines={1}>
                  {r.reviewerName}
                </Text>
                <Text style={styles.reviewDate}>{shortDate(r.updatedAt || r.createdAt)}</Text>
              </View>
              <StarRating rating={r.rating} size={14} />
              <Text style={styles.reviewText}>{r.comment}</Text>
            </View>
          </View>
        ))
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader
        onBack={() => navigation.goBack()}
        rightIcon="ellipsis-vertical"
        onRightPress={() => setShareVisible(true)}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProfileHeader profile={profile} followers={followers} following={following} />

        {isMe ? (
          <OutlineButton
            icon="create-outline"
            label="Edit Profile"
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditProfile')}
          />
        ) : (
          <View style={styles.actionRow}>
            <FilledButton
              icon={isFollowing ? 'person-remove-outline' : 'person-add-outline'}
              label={isFollowing ? 'Following' : 'Follow'}
              onPress={handleFollow}
              disabled={busy}
              style={styles.actionBtn}
            />
            <OutlineButton
              icon="chatbubble-outline"
              label="Messages"
              style={styles.actionBtn}
              onPress={() =>
                user
                  ? navigation.navigate('Chat', {
                      userId: profile?.uid || userId,
                      name: profile?.fullName,
                      avatar: profile?.avatar,
                    })
                  : Alert.alert('Thông báo', 'Bạn cần đăng nhập để nhắn tin.')
              }
            />
          </View>
        )}

        <View style={styles.tabRow}>
          {TABS.map((t) => (
            <TouchableOpacity key={t.key} style={styles.tab} onPress={() => setTab(t.key)}>
              <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
              <View style={[styles.tabLine, tab === t.key && styles.tabLineActive]} />
            </TouchableOpacity>
          ))}
        </View>

        {tab === 'about' && renderAbout()}
        {tab === 'event' && renderEvents()}
        {tab === 'reviews' && renderReviews()}
      </ScrollView>

      <ShareModal
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        content={buildProfileShare(profile)}
      />

      <Modal visible={reviewVisible} transparent animationType="fade" onRequestClose={() => setReviewVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setReviewVisible(false)}>
          <Pressable style={styles.reviewBox} onPress={() => {}}>
            <Text style={styles.reviewBoxTitle}>Đánh giá {profile.fullName}</Text>
            <View style={{ alignItems: 'center', marginVertical: 14 }}>
              <StarRating rating={rating} size={32} gap={8} onChange={setRating} />
            </View>
            <TextInput
              value={comment}
              onChangeText={setComment}
              placeholder="Chia sẻ trải nghiệm của bạn..."
              placeholderTextColor="#9D9898"
              multiline
              style={styles.reviewInput}
            />
            <View style={{ flexDirection: 'row', marginTop: 16 }}>
              <TouchableOpacity style={[styles.modalBtn, styles.modalCancel]} onPress={() => setReviewVisible(false)}>
                <Text style={{ color: '#747688', fontWeight: '600' }}>Huỷ</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.modalSubmit]} onPress={submitReview} disabled={savingReview}>
                {savingReview ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={{ color: '#FFF', fontWeight: '600' }}>Gửi đánh giá</Text>
                )}
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  editBtn: { alignSelf: 'center', marginTop: 20, width: 154 },
  actionRow: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  actionBtn: { flex: 1, marginHorizontal: 6, paddingHorizontal: 10 },

  tabRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 26, marginBottom: 18 },
  tab: { alignItems: 'center', flex: 1 },
  tabText: { fontSize: 15, color: '#747688', fontWeight: '500', letterSpacing: 0.5 },
  tabTextActive: { color: '#5669FF' },
  tabLine: { height: 3, width: 54, borderRadius: 2, marginTop: 6, backgroundColor: 'transparent' },
  tabLineActive: { backgroundColor: '#5669FF' },

  subTitle: { fontSize: 18, fontWeight: '500', color: '#172B4D', marginTop: 24, marginBottom: 12 },
  emptyText: { color: '#9D9898', fontSize: 14, textAlign: 'center', marginTop: 20 },

  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 8,
    marginBottom: 14,
    elevation: 3,
    shadowColor: '#575C8A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  eventImg: { width: 80, height: 92, borderRadius: 10, backgroundColor: '#EEE' },
  eventDate: { fontSize: 12, color: '#5669FF', fontWeight: '500', marginBottom: 6 },
  eventTitle: { fontSize: 15, fontWeight: '600', color: '#120D26', lineHeight: 22 },

  reviewSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  avgText: { fontSize: 22, fontWeight: '600', color: '#120D26', marginRight: 8 },
  reviewCount: { fontSize: 12, color: '#747688', marginTop: 2 },
  writeBtn: { backgroundColor: '#EEF0FF', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  writeText: { color: '#5669FF', fontWeight: '600', fontSize: 13 },
  reviewItem: { flexDirection: 'row', marginBottom: 22 },
  reviewAvatar: { width: 34, height: 34, borderRadius: 17, marginRight: 12, backgroundColor: '#EEE' },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  reviewName: { fontSize: 16, fontWeight: '500', color: '#120D26', flex: 1 },
  reviewDate: { fontSize: 13, color: '#ADAFBB' },
  reviewText: { fontSize: 14, color: '#3C3E56', lineHeight: 23, marginTop: 8 },

  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 },
  reviewBox: { backgroundColor: '#FFF', borderRadius: 20, padding: 20 },
  reviewBoxTitle: { fontSize: 18, fontWeight: '600', color: '#120D26', textAlign: 'center' },
  reviewInput: {
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
    color: '#120D26',
  },
  modalBtn: { flex: 1, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  modalCancel: { backgroundColor: '#F2F2F2', marginRight: 8 },
  modalSubmit: { backgroundColor: '#5669FF', marginLeft: 8 },
});
