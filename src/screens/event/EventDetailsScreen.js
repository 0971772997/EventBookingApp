import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  ImageBackground,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import ShareModal from '../../components/ShareModal';
import InviteFriendModal from '../../components/InviteFriendModal';
import {
  useCurrentUserProfile,
  useEvent,
  useIsBookmarked,
  useIsFollowing,
  useUserProfile,
} from '../../hooks/useFirestore';
import { buildEventShare, followUser, unfollowUser } from '../../services/socialService';
import { toggleBookmark } from '../../services/chatService';

export default function EventDetailsScreen({ route, navigation }) {
  const [shareVisible, setShareVisible] = useState(false);
  const [inviteVisible, setInviteVisible] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);

  // Nhận dữ liệu từ các màn hình (Home/Search: eventData, Events: event, Map: item, Notification: eventId)
  const params = route?.params || {};
  const initialEvent = params.eventData || params.event || params.item || null;
  const eventId = initialEvent?.id || params.eventId;
  // Đồng bộ realtime với Firestore (số người tham gia, thông tin cập nhật)
  const eventData = useEvent(eventId, initialEvent);

  const { user, profile: me } = useCurrentUserProfile();
  const organizerId = eventData?.organizerId;
  const { profile: organizer } = useUserProfile(organizerId);
  const isFollowing = useIsFollowing(user?.uid, organizerId);
  const isOwnEvent = !!user && user.uid === organizerId;
  // Bookmark lưu trên Firestore: users/{uid}/bookmarks/{eventId}
  const isBookmarked = useIsBookmarked(user?.uid, eventData?.id);

  const handleBookmark = async () => {
    if (!user) return Alert.alert('Thông báo', 'Bạn cần đăng nhập để lưu sự kiện.');
    if (!eventData?.id) return Alert.alert('Thông báo', 'Sự kiện mẫu không thể lưu.');
    try {
      await toggleBookmark(user.uid, eventData, isBookmarked);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật bookmark.');
    }
  };

  const handleFollow = async () => {
    if (!user) return Alert.alert('Thông báo', 'Bạn cần đăng nhập để theo dõi.');
    if (!organizerId) return Alert.alert('Thông báo', 'Sự kiện này chưa có thông tin nhà tổ chức.');
    setFollowBusy(true);
    try {
      if (isFollowing) await unfollowUser(user.uid, organizerId);
      else await followUser(me, organizerId);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái theo dõi.');
    } finally {
      setFollowBusy(false);
    }
  };

  const handleInvite = () => {
    if (!user) return Alert.alert('Thông báo', 'Bạn cần đăng nhập để mời bạn bè.');
    if (!eventData?.id) return Alert.alert('Thông báo', 'Sự kiện mẫu không thể gửi lời mời.');
    setInviteVisible(true);
  };

  const openOrganizer = () => {
    if (organizerId) navigation.push('OrganizerProfile', { userId: organizerId });
    else Alert.alert('Thông báo', 'Sự kiện này chưa có thông tin nhà tổ chức.');
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner Image & Top Header Controls */}
        <ImageBackground
          source={{ uri: eventData?.image || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1000' }}
          style={styles.headerImage}
        >
          <SafeAreaView style={styles.headerOverlay}>
            <TouchableOpacity 
              style={styles.iconCircle} 
              onPress={() => navigation.goBack()}
            >
              <Ionicons name="arrow-back" size={22} color="#FFFFFF" />
            </TouchableOpacity>
            
            <Text style={styles.headerTitle}>Event Details</Text>

            <View style={{ flexDirection: 'row' }}>
              <TouchableOpacity
                style={[styles.iconCircle, { marginRight: 10 }]}
                onPress={() => setShareVisible(true)}
              >
                <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.iconCircle}
                onPress={handleBookmark}
              >
                <Ionicons
                  name={isBookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color="#FFFFFF"
                />
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </ImageBackground>

        {/* Floating Attendees Bar */}
        <View style={styles.attendeesCard}>
          <View style={styles.avatarGroup}>
            <Image 
              source={{ uri: 'https://i.pravatar.cc/100?img=1' }} 
              style={[styles.avatar, { zIndex: 3 }]} 
            />
            <Image 
              source={{ uri: 'https://i.pravatar.cc/100?img=2' }} 
              style={[styles.avatar, { zIndex: 2, marginLeft: -12 }]} 
            />
            <Image 
              source={{ uri: 'https://i.pravatar.cc/100?img=3' }} 
              style={[styles.avatar, { zIndex: 1, marginLeft: -12 }]} 
            />
            <Text style={styles.goingText}>+{eventData?.goingCount || 20} Going</Text>
          </View>
          <TouchableOpacity style={styles.inviteBtn} onPress={handleInvite}>
            <Text style={styles.inviteText}>Invite</Text>
          </TouchableOpacity>
        </View>

        {/* Event Content Section */}
        <View style={styles.bodyContainer}>
          <Text style={styles.eventTitle}>{eventData?.title || 'International Band Music Concert'}</Text>

          {/* Date & Time Info */}
          <View style={styles.infoRow}>
            <View style={styles.iconBox}>
              <Ionicons name="calendar-outline" size={24} color={COLORS.primary || '#5669FF'} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoPrimary}>{eventData?.date || '14 December, 2021'}</Text>
              <Text style={styles.infoSecondary}>{eventData?.time || 'Tuesday, 4:00PM - 9:00PM'}</Text>
            </View>
          </View>

          {/* Location Info */}
          <TouchableOpacity 
            style={styles.infoRow}
            onPress={() => navigation.navigate('Map')}
          >
            <View style={styles.iconBox}>
              <Ionicons name="location-outline" size={24} color={COLORS.primary || '#5669FF'} />
            </View>
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoPrimary}>{eventData?.location || 'Gala Convention Center'}</Text>
              <Text style={styles.infoSecondary}>{eventData?.address || '36 Guild Street London, UK'}</Text>
            </View>
          </TouchableOpacity>

          {/* Organizer Info */}
          <View style={styles.organizerRow}>
            <TouchableOpacity
              style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}
              onPress={openOrganizer}
              activeOpacity={0.7}
            >
              <Image
                source={{ uri: organizer?.avatar || eventData?.organizerAvatar || 'https://i.pravatar.cc/100?img=12' }}
                style={styles.organizerAvatar}
              />
              <View style={styles.organizerTextContainer}>
                <Text style={styles.organizerName}>
                  {organizer?.fullName || eventData?.organizerName || 'Ashfak Sayem'}
                </Text>
                <Text style={styles.organizerRole}>Organizer</Text>
              </View>
            </TouchableOpacity>
            {!isOwnEvent && (
              <TouchableOpacity
                style={[styles.followBtn, isFollowing && styles.followingBtn]}
                onPress={handleFollow}
                disabled={followBusy}
              >
                <Text style={[styles.followBtnText, isFollowing && styles.followingBtnText]}>
                  {isFollowing ? 'Following' : 'Follow'}
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* About Event */}
          <Text style={styles.sectionTitle}>About Event</Text>
          <Text style={styles.aboutText}>
            {eventData?.description || 'Enjoy your favorite dishe and a lovely your friends and family and have a great time. Food from local food trucks will be available for purchase...'}
            <Text style={styles.readMoreText}> Read More</Text>
          </Text>
        </View>
      </ScrollView>

      <ShareModal
        visible={shareVisible}
        onClose={() => setShareVisible(false)}
        content={buildEventShare(eventData)}
      />
      <InviteFriendModal
        visible={inviteVisible}
        onClose={() => setInviteVisible(false)}
        event={eventData}
        currentUser={me}
      />

      {/* Floating Bottom Action Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.buyButton}>
          <Text style={styles.buyButtonText}>
            BUY TICKET ${eventData?.price || '120'}
          </Text>
          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={16} color="#FFFFFF" />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  scrollContent: { paddingBottom: 110 },
  headerImage: { width: '100%', height: 240, justifyContent: 'space-between' },
  headerOverlay: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: StatusBar.currentHeight || 20,
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  attendeesCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 40,
    marginTop: -25,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  avatarGroup: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: '#FFFFFF' },
  goingText: { marginLeft: 10, color: '#3F38DD', fontWeight: 'bold', fontSize: 13 },
  inviteBtn: { backgroundColor: '#5669FF', paddingHorizontal: 14, paddingVertical: 6, borderRadius: 14 },
  inviteText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  bodyContainer: { paddingHorizontal: 24, paddingTop: 20 },
  eventTitle: { fontSize: 32, fontWeight: '400', color: '#120D26', marginBottom: 20, lineHeight: 40 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#EAE8FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoTextContainer: { flex: 1 },
  infoPrimary: { fontSize: 15, fontWeight: '600', color: '#120D26' },
  infoSecondary: { fontSize: 12, color: '#747688', marginTop: 3 },
  organizerRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 10 },
  organizerAvatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  organizerTextContainer: { flex: 1 },
  organizerName: { fontSize: 15, fontWeight: '600', color: '#120D26' },
  organizerRole: { fontSize: 12, color: '#747688', marginTop: 2 },
  followBtn: { backgroundColor: '#EAE8FF', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  followingBtn: { backgroundColor: '#5669FF' },
  followBtnText: { color: '#5669FF', fontSize: 13, fontWeight: '500' },
  followingBtnText: { color: '#FFFFFF' },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#120D26', marginTop: 20, marginBottom: 8 },
  aboutText: { fontSize: 15, color: '#120D26', lineHeight: 24 },
  readMoreText: { color: '#5669FF', fontWeight: 'bold' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 40,
    paddingVertical: 16,
  },
  buyButton: {
    backgroundColor: '#5669FF',
    height: 56,
    borderRadius: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  buyButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 },
  arrowCircle: {
    position: 'absolute',
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
