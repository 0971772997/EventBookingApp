import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Import kết nối Firebase
import { db } from '../../config/firebaseConfig';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

const COLORS = {
  primary: '#5669FF',
  white: '#FFFFFF',
  textDark: '#120D26',
  textGray: '#747688',
  bgGray: '#F5F5F5',
  tabBg: '#EAEAEA',
};

export default function EventsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' hoặc 'past'
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Lấy dữ liệu Realtime từ Firestore
  useEffect(() => {
    const eventsRef = collection(db, 'events');
    const q = query(eventsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const eventList = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setEvents(eventList);
        setLoading(false);
      },
      (error) => {
        console.error('Lỗi khi lấy danh sách sự kiện: ', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Kiểm tra sự kiện thuộc về tương lai (Upcoming) hay quá khứ (Past)
  const isUpcomingEvent = (dateValue) => {
    // 1. Nếu không nhập ngày -> Tự động cho vào Past Events
    if (!dateValue) return false; 

    let eventDate = null;

    // 2. Nếu date lưu dạng Firestore Timestamp (đối tượng)
    if (typeof dateValue === 'object' && dateValue.toDate) {
      eventDate = dateValue.toDate();
    } else {
      // 3. Xử lý ngày nhập tay dạng chuỗi (Text)
      const dateString = String(dateValue).trim();

      // Kiểm tra xem user có nhập theo chuẩn DD/MM/YYYY hoặc DD-MM-YYYY không (VD: 14/12/2021)
      const dateRegex = /^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/;
      const match = dateString.match(dateRegex);

      if (match) {
        // Tách ngày, tháng, năm để tạo đối tượng Date chính xác
        const day = parseInt(match[1], 10);
        const month = parseInt(match[2], 10) - 1; // JS đếm tháng từ 0-11
        const year = parseInt(match[3], 10);
        eventDate = new Date(year, month, day);
      } else {
        // Nếu nhập theo chuẩn tiếng Anh (VD: 14 December, 2021)
        eventDate = new Date(dateString);
      }
    }

    // 4. CHỐT CHẶN CUỐI: Nếu định dạng nhập vào quá lạ, JS không đọc được (Invalid Date)
    // -> Bắt buộc trả về false (Đẩy thẳng về Past Events)
    if (!eventDate || isNaN(eventDate.getTime())) {
      return false; 
    }

    // 5. So sánh với thời gian thực tế hiện tại
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Đưa thời gian hiện tại về đầu ngày để so sánh chuẩn xác

    // Trả về true (Upcoming) nếu sự kiện diễn ra vào hôm nay hoặc tương lai
    return eventDate >= now; 
  };

  // Lọc dữ liệu hiển thị theo tab được chọn
  const displayEvents = events.filter((item) => {
    const upcoming = isUpcomingEvent(item.date);
    return activeTab === 'upcoming' ? upcoming : !upcoming;
  });

  // Render thẻ sự kiện
  const renderEventItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('EventDetails', { event: item })}
    >
      <Image
        source={{
          uri:
            item.image ||
            'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1000',
        }}
        style={styles.cardImage}
      />
      <View style={styles.cardInfo}>
        <Text style={styles.cardDate}>
          {item.date || 'Wed, Apr 28 · 5:30 PM'}
        </Text>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={14} color={COLORS.textGray} />
          <Text style={styles.cardLocation} numberOfLines={1}>
            {item.location}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // Render giao diện khi không có sự kiện (Empty State)
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.illustrationCircle}>
        <Image
          source={{
            uri: 'https://cdn-icons-png.flaticon.com/512/2693/2693507.png',
          }}
          style={styles.illustrationImg}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.emptyTitle}>
        {activeTab === 'upcoming' ? 'No Upcoming Event' : 'No Past Event'}
      </Text>
      <Text style={styles.emptySubText}>
        {activeTab === 'upcoming'
          ? 'Lorem ipsum dolor sit amet, consectetur'
          : 'You have no past events recorded yet'}
      </Text>

      {activeTab === 'upcoming' && (
        <TouchableOpacity
          style={styles.exploreBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('MainApp')}
        >
          <Text style={styles.exploreBtnText}>EXPLORE EVENTS</Text>
          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
          </View>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Events</Text>
        <View style={styles.headerRightBtns}>
          <TouchableOpacity 
            style={styles.headerBtn}
            onPress={() => navigation.navigate('Search')}
          >
            <Ionicons name="search-outline" size={22} color={COLORS.textDark} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn}>
            <Ionicons
              name="ellipsis-vertical"
              size={20}
              color={COLORS.textDark}
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Segmented Control / Tab Switcher */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'upcoming' && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab('upcoming')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'upcoming' && styles.activeTabText,
            ]}
          >
            UPCOMING
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'past' && styles.activeTabButton,
          ]}
          onPress={() => setActiveTab('past')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'past' && styles.activeTabText,
            ]}
          >
            PAST EVENTS
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content Container */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : displayEvents.length > 0 ? (
        <FlatList
          data={displayEvents}
          keyExtractor={(item) => item.id}
          renderItem={renderEventItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        renderEmptyState()
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
  headerBtn: {
    padding: 6,
  },
  headerRightBtns: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F4F4F6',
    marginHorizontal: 24,
    marginVertical: 12,
    borderRadius: 30,
    padding: 4,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 24,
  },
  activeTabButton: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textGray,
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  cardImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#E1E1E1',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'space-between',
  },
  cardDate: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginVertical: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardLocation: {
    fontSize: 13,
    color: COLORS.textGray,
    marginLeft: 4,
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  illustrationCircle: {
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: '#F2F2F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  illustrationImg: {
    width: 110,
    height: 110,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: COLORS.textGray,
    textAlign: 'center',
    marginBottom: 36,
  },
  exploreBtn: {
    backgroundColor: COLORS.primary,
    width: '100%',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  exploreBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  arrowCircle: {
    position: 'absolute',
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
