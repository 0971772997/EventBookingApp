import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';
import FilterModal from '../../components/FilterModal';
import ShareModal from '../../components/ShareModal';
import { useCurrentUserProfile, useUnreadNotificationCount } from '../../hooks/useFirestore';
import { buildAppInviteShare } from '../../services/socialService';

// Import Firebase Firestore
import { db } from '../../config/firebaseConfig';
import { collection, onSnapshot } from 'firebase/firestore';

const AVATARS = [
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/men/32.jpg',
];

export default function HomeScreen({ navigation }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFilterVisible, setFilterVisible] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);
  const [isShareVisible, setShareVisible] = useState(false);
  const { user, profile } = useCurrentUserProfile();
  const unreadCount = useUnreadNotificationCount(user?.uid);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'events'),
      (snapshot) => {
        const eventList = [];
        snapshot.forEach((doc) => {
          eventList.push({ id: doc.id, ...doc.data() });
        });
        setEvents(eventList);
        setLoading(false);
      },
      (error) => {
        console.error('Lỗi khi lấy danh sách sự kiện:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleApplyFilter = (filters) => {
    setActiveFilter(filters);
  };

  const displayEvents = events.filter((item) => {
    if (!activeFilter) return true;
    
    // Lọc theo category
    if (activeFilter.category && activeFilter.category !== '') {
      const itemCat = item.category ? item.category.toLowerCase() : '';
      if (itemCat !== activeFilter.category.toLowerCase()) {
        return false;
      }
    }
    
    // Lọc theo location
    if (activeFilter.location && activeFilter.location.trim() !== '') {
      const locQuery = activeFilter.location.toLowerCase();
      const itemLoc = item.location ? item.location.toLowerCase() : '';
      if (!itemLoc.includes(locQuery)) {
        return false;
      }
    }

    // Lọc theo price (min, max)
    if (activeFilter.minPrice && activeFilter.minPrice !== '') {
      const minP = parseFloat(activeFilter.minPrice);
      const itemPrice = parseFloat(item.price || 0);
      if (itemPrice < minP) return false;
    }
    if (activeFilter.maxPrice && activeFilter.maxPrice !== '') {
      const maxP = parseFloat(activeFilter.maxPrice);
      const itemPrice = parseFloat(item.price || 0);
      if (itemPrice > maxP) return false;
    }
    
    // Time logic can be added similarly
    
    return true;
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#FFF' }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 90 }}>
        {/* HEADER */}
        <View style={styles.header}>
          <SafeAreaView edges={['top']}>
            <View style={styles.topRow}>
              <TouchableOpacity onPress={() => navigation.openDrawer && navigation.openDrawer()}>
                <Ionicons name="menu-outline" size={28} color="#FFF" />
              </TouchableOpacity>

              <View style={{ alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.locationTitle}>Current Location</Text>
                  <Ionicons name="caret-down" size={12} color="#FFF" style={{ marginLeft: 4 }} />
                </View>
                <Text style={styles.locationSub}>New York, USA</Text>
              </View>

              <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.navigate('Notification')}>
                <Ionicons name="notifications-outline" size={20} color="#FFF" />
                {unreadCount > 0 && <View style={styles.bellDot} />}
              </TouchableOpacity>
            </View>

            <View style={styles.searchRow}>
              <Ionicons name="search" size={20} color="#FFF" style={{ marginRight: 8 }} />
              <TouchableOpacity 
                style={{ flex: 1, justifyContent: 'center' }}
                onPress={() => navigation.navigate('Search')}
              >
                <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 15 }}>Search...</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.filterBtn} onPress={() => setFilterVisible(true)}>
                <Ionicons name="options-outline" size={18} color="#FFF" />
                <Text style={styles.filterText}>Filters</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}
            >
              <TouchableOpacity style={[styles.catPill, { backgroundColor: '#F2583E' }]}>
                <Ionicons name="basketball-outline" size={18} color="#FFF" />
                <Text style={styles.catText}>Sports</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.catPill, { backgroundColor: '#F5A623' }]}>
                <Ionicons name="musical-notes-outline" size={18} color="#FFF" />
                <Text style={styles.catText}>Music</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.catPill, { backgroundColor: '#29D697' }]}>
                <Ionicons name="fast-food-outline" size={18} color="#FFF" />
                <Text style={styles.catText}>Food</Text>
              </TouchableOpacity>
            </ScrollView>
          </SafeAreaView>
        </View>

        {/* UPCOMING EVENTS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Upcoming Events</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllEvents')}>
            <Text style={styles.seeAllText}>See All ›</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ paddingLeft: 24 }}>
          {loading ? (
            <ActivityIndicator size="large" color={COLORS?.primary || '#5669FF'} style={{ marginVertical: 20 }} />
          ) : displayEvents.length > 0 ? (
            displayEvents.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.eventCard}
                activeOpacity={0.88}
                onPress={() => navigation.navigate('EventDetails', { eventData: item })}
              >
                <Image
                  source={{ uri: item.image || 'https://picsum.photos/300/200' }}
                  style={styles.cardImg}
                />
                <View style={styles.dateBadge}>
                  <Text style={styles.dateNum}>{String(item.dateNum || '10')}</Text>
                  <Text style={styles.dateMonth}>{String(item.dateMonth || 'JUNE')}</Text>
                </View>
                <TouchableOpacity style={styles.bookmarkBtn}>
                  <Ionicons name="bookmark" size={16} color="#EB5757" />
                </TouchableOpacity>

                <View style={styles.cardContent}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {String(item.title || 'Event Title')}
                  </Text>

                  <View style={styles.goingRow}>
                    <View style={styles.avatarStack}>
                      {AVATARS.map((img, idx) => (
                        <Image key={idx} source={{ uri: img }} style={[styles.avatarImg, { marginLeft: idx === 0 ? 0 : -8 }]} />
                      ))}
                    </View>
                    <Text style={styles.goingText}>+{String(item.goingCount || 20)} Going</Text>
                  </View>

                  <View style={styles.locationRow}>
                    <Ionicons name="location" size={14} color="#747688" />
                    <Text style={styles.locationCardText} numberOfLines={1}>
                      {String(item.location || 'Location Address')}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <TouchableOpacity
              style={styles.eventCard}
              activeOpacity={0.88}
              onPress={() => navigation.navigate('EventDetails')}
            >
              <Image
                source={{ uri: 'https://picsum.photos/300/200?random=1' }}
                style={styles.cardImg}
              />
              <View style={styles.dateBadge}>
                <Text style={styles.dateNum}>10</Text>
                <Text style={styles.dateMonth}>JUNE</Text>
              </View>
              <TouchableOpacity style={styles.bookmarkBtn}>
                <Ionicons name="bookmark" size={16} color="#EB5757" />
              </TouchableOpacity>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  International Band Mu...
                </Text>

                <View style={styles.goingRow}>
                  <View style={styles.avatarStack}>
                    {AVATARS.map((img, idx) => (
                      <Image key={idx} source={{ uri: img }} style={[styles.avatarImg, { marginLeft: idx === 0 ? 0 : -8 }]} />
                    ))}
                  </View>
                  <Text style={styles.goingText}>+20 Going</Text>
                </View>

                <View style={styles.locationRow}>
                  <Ionicons name="location" size={14} color="#747688" />
                  <Text style={styles.locationCardText} numberOfLines={1}>
                    36 Guild Street London, UK
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        </ScrollView>

        {/* BANNER INVITE FRIENDS */}
        <View style={styles.inviteCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inviteTitle}>Invite your friends</Text>
            <Text style={styles.inviteSub}>Get $20 for ticket</Text>
            <TouchableOpacity style={styles.inviteBtn} onPress={() => setShareVisible(true)}>
              <Text style={styles.inviteBtnText}>INVITE</Text>
            </TouchableOpacity>
          </View>
          <Ionicons name="gift-outline" size={70} color="#00F8FF" style={{ opacity: 0.8 }} />
        </View>

        {/* NEARBY YOU */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Nearby You</Text>
          <TouchableOpacity onPress={() => navigation.navigate('AllEvents')}>
            <Text style={styles.seeAllText}>See All ›</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Filter Modal */}
      <FilterModal 
        visible={isFilterVisible} 
        onClose={() => setFilterVisible(false)} 
        onApply={handleApplyFilter}
      />

      <ShareModal
        visible={isShareVisible}
        onClose={() => setShareVisible(false)}
        content={buildAppInviteShare(profile)}
      />

      {/* BOTTOM TAB BAR */}
      <View style={styles.tabBarContainer}>
        <TouchableOpacity style={styles.tabItem}>
          <Ionicons name="compass" size={24} color={COLORS?.primary || '#5669FF'} />
          <Text style={[styles.tabLabel, { color: COLORS?.primary || '#5669FF' }]}>Explore</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('AllEvents')}>
          <Ionicons name="calendar-outline" size={22} color="#747688" />
          <Text style={styles.tabLabel}>Events</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.addTabBtn}
          onPress={() => navigation.navigate('AddEvent')}
        >
          <Ionicons name="add" size={28} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Map')}>
          <Ionicons name="location-outline" size={22} color="#747688" />
          <Text style={styles.tabLabel}>Map</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.tabItem} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person-outline" size={22} color="#747688" />
          <Text style={styles.tabLabel}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS?.primary || '#5669FF',
    borderBottomLeftRadius: 33,
    borderBottomRightRadius: 33,
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  locationTitle: { color: 'rgba(255,255,255,0.7)', fontSize: 12 },
  locationSub: { color: '#FFF', fontWeight: 'bold', fontSize: 14 },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#02E9FE',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 14,
  },
  searchInput: { flex: 1, color: '#FFF', fontSize: 15 },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  filterText: { color: '#FFF', fontSize: 12, marginLeft: 4 },
  categoryScroll: { paddingTop: 6 },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  catText: { color: '#FFF', fontWeight: '600', marginLeft: 6, fontSize: 14 },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 20,
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#120D26' },
  seeAllText: { color: '#747688', fontSize: 14 },

  eventCard: {
    width: 218,
    backgroundColor: '#FFF',
    borderRadius: 18,
    padding: 9,
    marginRight: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    marginBottom: 10,
  },
  cardImg: { width: '100%', height: 130, borderRadius: 12 },
  dateBadge: {
    position: 'absolute',
    top: 16,
    left: 16,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 10,
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dateNum: { color: '#EB5757', fontWeight: 'bold', fontSize: 15 },
  dateMonth: { color: '#EB5757', fontSize: 9, fontWeight: 'bold' },
  bookmarkBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 7,
    padding: 6,
  },
  cardContent: { marginTop: 10 },
  cardTitle: { fontSize: 15, fontWeight: 'bold', color: '#120D26' },
  
  goingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  avatarStack: {
    flexDirection: 'row',
    marginRight: 6,
  },
  avatarImg: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: '#FFF',
  },
  goingText: { color: '#3F38DD', fontSize: 12, fontWeight: 'bold' },

  locationRow: { flexDirection: 'row', alignItems: 'center' },
  locationCardText: { color: '#747688', fontSize: 12, marginLeft: 4, flex: 1 },

  inviteCard: {
    flexDirection: 'row',
    backgroundColor: '#D6F8F6',
    marginHorizontal: 24,
    marginVertical: 15,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
  },
  inviteTitle: { fontSize: 18, fontWeight: 'bold', color: '#120D26' },
  inviteSub: { color: '#484D70', fontSize: 13, marginVertical: 4 },
  inviteBtn: {
    backgroundColor: '#00F8FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  inviteBtnText: { color: '#FFF', fontWeight: 'bold', fontSize: 12 },

  tabBarContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderColor: '#E4DFDF',
  },
  tabItem: { alignItems: 'center', justifyContent: 'center' },
  tabLabel: { fontSize: 11, color: '#747688', marginTop: 2 },
  addTabBtn: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS?.primary || '#5669FF',
    justifyContent: 'center',
    alignItems: 'center',
    top: -15,
    elevation: 4,
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
});
