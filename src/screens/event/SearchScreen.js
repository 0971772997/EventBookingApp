import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../../config/firebaseConfig';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import FilterModal from '../../components/FilterModal'; // <-- Import FilterModal

const COLORS = {
  primary: '#5669FF',
  white: '#FFFFFF',
  textDark: '#120D26',
  textGray: '#747688',
  bgGray: '#F5F5F5',
};

export default function SearchScreen({ navigation }) {
  const [searchText, setSearchText] = useState('');
  const [events, setEvents] = useState([]);
  const [filteredEvents, setFilteredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFilterVisible, setFilterVisible] = useState(false);
  const [activeFilter, setActiveFilter] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const eventsRef = collection(db, 'events');
      const q = query(eventsRef, orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const eventList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setEvents(eventList);
      applyFiltersAndSearch(eventList, searchText, activeFilter);
    } catch (error) {
      console.error('Lỗi khi lấy danh sách sự kiện:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSearch = (sourceEvents, search, filterObj) => {
    let result = sourceEvents;
    
    // Lọc theo search text
    if (search && search.trim() !== '') {
      const lowercasedQuery = search.toLowerCase();
      result = result.filter(item => {
        const title = item.title ? item.title.toLowerCase() : '';
        return title.includes(lowercasedQuery);
      });
    }

    // Lọc theo bộ lọc từ modal
    if (filterObj) {
      // Category
      if (filterObj.category && filterObj.category !== '') {
        result = result.filter(item => {
          const itemCat = item.category ? item.category.toLowerCase() : '';
          return itemCat === filterObj.category.toLowerCase();
        });
      }

      // Location
      if (filterObj.location && filterObj.location.trim() !== '') {
        const locQuery = filterObj.location.toLowerCase();
        result = result.filter(item => {
          const itemLoc = item.location ? item.location.toLowerCase() : '';
          return itemLoc.includes(locQuery);
        });
      }

      // Price (min, max)
      if (filterObj.minPrice && filterObj.minPrice !== '') {
        const minP = parseFloat(filterObj.minPrice);
        result = result.filter(item => {
          const itemPrice = parseFloat(item.price || 0);
          return itemPrice >= minP;
        });
      }
      if (filterObj.maxPrice && filterObj.maxPrice !== '') {
        const maxP = parseFloat(filterObj.maxPrice);
        result = result.filter(item => {
          const itemPrice = parseFloat(item.price || 0);
          return itemPrice <= maxP;
        });
      }

      // Time (simplified string check for demo, can be expanded to real Date logic)
      if (filterObj.time && filterObj.time !== '') {
        const timeFilter = filterObj.time; // 'today', 'tomorrow', 'this_week'
        // Thực tế cần parse item.date để so sánh với thời gian hiện tại
        // Ở đây là code mô phỏng cơ bản
        // result = result.filter(item => { ... })
      }
    }

    setFilteredEvents(result);
  };

  const handleSearch = (text) => {
    setSearchText(text);
    applyFiltersAndSearch(events, text, activeFilter);
  };

  const handleApplyFilter = (filters) => {
    setActiveFilter(filters);
    applyFiltersAndSearch(events, searchText, filters);
  };

  const renderEventItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate('EventDetails', { eventData: item })}
    >
      <Image
        source={{
          uri: item.image || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1000',
        }}
        style={styles.cardImage}
      />
      <View style={styles.cardInfo}>
        <Text style={styles.cardDate}>
          {item.date || '1ST MAY - SAT - 2:00 PM'}
        </Text>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={COLORS.textDark} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Search</Text>
      </View>

      {/* Search Input Container */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={22} color={COLORS.primary} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search..."
          placeholderTextColor="#A0A0A0"
          value={searchText}
          onChangeText={handleSearch}
          autoFocus
        />
        <TouchableOpacity 
          style={styles.filterBtn}
          onPress={() => setFilterVisible(true)} // Mở modal khi bấm Filter
        >
          <Ionicons name="options-outline" size={16} color={COLORS.white} />
          <Text style={styles.filterText}>Filters</Text>
        </TouchableOpacity>
      </View>

      {/* Results */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id}
          renderItem={renderEventItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No events found</Text>
            </View>
          }
        />
      )}

      {/* Filter Modal */}
      <FilterModal 
        visible={isFilterVisible} 
        onClose={() => setFilterVisible(false)} 
        onApply={handleApplyFilter} 
      />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backBtn: {
    padding: 4,
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 44,
    fontSize: 20,
    color: COLORS.textDark,
    borderLeftWidth: 1,
    borderLeftColor: '#E0E0E0',
    paddingLeft: 10,
  },
  filterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    marginLeft: 12,
  },
  filterText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 6,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 10,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardImage: {
    width: 90,
    height: 90,
    borderRadius: 12,
    backgroundColor: '#E1E1E1',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  cardDate: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textDark,
    lineHeight: 22,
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
    marginTop: 40,
  },
  emptyText: {
    fontSize: 16,
    color: COLORS.textGray,
  },
});
