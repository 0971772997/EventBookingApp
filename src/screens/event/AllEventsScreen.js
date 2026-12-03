import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

// Import Firebase Firestore
import { db } from '../../config/firebaseConfig';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export default function AllEventsScreen({ navigation }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = [];
        snapshot.forEach((doc) => {
          list.push({ id: doc.id, ...doc.data() });
        });
        setEvents(list);
        setLoading(false);
      },
      (error) => {
        console.error('Lỗi khi lấy danh sách sự kiện:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const renderEventItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={() => navigation.navigate('EventDetails', { eventData: item })}
    >
      <Image
        source={{ uri: item.image || 'https://picsum.photos/300/200' }}
        style={styles.cardImg}
      />
      <View style={styles.cardBody}>
        <Text style={styles.dateText}>
          {String(item.dateNum || '10')} {String(item.dateMonth || 'JUNE')}
        </Text>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {String(item.title || 'Event Title')}
        </Text>
        <View style={styles.locationRow}>
          <Ionicons name="location" size={14} color="#747688" />
          <Text style={styles.locationText} numberOfLines={1}>
            {String(item.location || 'Location Address')}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFF' }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#120D26" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Events</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS?.primary || '#5669FF'} style={{ marginTop: 40 }} />
      ) : events.length > 0 ? (
        <FlatList
          data={events}
          keyExtractor={(item) => item.id}
          renderItem={renderEventItem}
          contentContainerStyle={{ padding: 24 }}
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Chưa có sự kiện nào được tạo.</Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderColor: '#F0F0F0',
  },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#120D26' },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 10,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardImg: { width: 100, height: 100, borderRadius: 12 },
  cardBody: { flex: 1, marginLeft: 14, justifyContent: 'center' },
  dateText: { color: COLORS?.primary || '#5669FF', fontSize: 13, fontWeight: 'bold', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#120D26', marginBottom: 6 },
  locationRow: { flexDirection: 'row', alignItems: 'center' },
  locationText: { color: '#747688', fontSize: 12, marginLeft: 4, flex: 1 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { color: '#747688', fontSize: 15 },
});
