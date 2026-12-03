import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from '../../components/map/MapComponents';
import { Ionicons, MaterialIcons, FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

const { width, height } = Dimensions.get('window');

const MAP_MARKERS = [
  {
    id: '1',
    title: "Jo Malone London's Mother's Day",
    category: 'sports',
    color: '#F2583E',
    icon: 'basketball-ball',
    latitude: 37.774929,
    longitude: -122.419416,
    date: 'Wed, Apr 28 • 5:30 PM',
    location: 'Radius Gallery • Santa Cruz, CA',
    image: 'https://picsum.photos/300/200?random=1',
  },
  {
    id: '2',
    title: 'International Band Music Concert',
    category: 'music',
    color: '#46CDFB',
    icon: 'music',
    latitude: 37.784929,
    longitude: -122.409416,
    date: 'Tue, Dec 14 • 4:00 PM',
    location: 'Gala Convention Center • London',
    image: 'https://picsum.photos/300/200?random=2',
  },
  {
    id: '3',
    title: 'Food Festival 2026',
    category: 'food',
    color: '#29D697',
    icon: 'utensils',
    latitude: 37.764929,
    longitude: -122.429416,
    date: 'Fri, Aug 20 • 6:00 PM',
    location: 'Central Park • New York',
    image: 'https://picsum.photos/300/200?random=3',
  },
];

const CATEGORIES = [
  { id: 'sports', label: 'Sports', icon: 'basketball-ball', color: '#F2583E' },
  { id: 'music', label: 'Music', icon: 'music', color: '#46CDFB' },
  { id: 'food', label: 'Food', icon: 'utensils', color: '#29D697' },
  { id: 'art', label: 'Art', icon: 'palette', color: '#A259FF' },
];

export default function MapScreen({ navigation }) {
  const mapRef = useRef(null);
  const [activeCategory, setActiveCategory] = useState('sports');
  const [selectedEvent, setSelectedEvent] = useState(MAP_MARKERS[0]);

  const initialRegion = {
    latitude: 37.774929,
    longitude: -122.419416,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const handleSelectMarker = (marker) => {
    setSelectedEvent(marker);
    mapRef.current?.animateToRegion(
      {
        latitude: marker.latitude,
        longitude: marker.longitude,
        latitudeDelta: 0.03,
        longitudeDelta: 0.03,
      },
      500
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Bản đồ trực tiếp (Google Maps) */}
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        initialRegion={initialRegion}
        showsUserLocation
        showsMyLocationButton={false}
      >
        {MAP_MARKERS.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude, longitude: item.longitude }}
            onPress={() => handleSelectMarker(item)}
          >
            <View style={[styles.customPin, { backgroundColor: item.color }]}>
              <FontAwesome5 name={item.icon} size={14} color="#FFF" />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Top Header Overlay */}
      <SafeAreaView style={styles.topOverlay}>
        <View style={styles.searchRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="chevron-back" size={24} color="#120D26" />
          </TouchableOpacity>

          <View style={styles.searchBar}>
            <Ionicons name="search" size={18} color="#747688" style={{ marginRight: 8 }} />
            <TextInput
              placeholder="Find for food or restaurant..."
              placeholderTextColor="#9D9898"
              style={styles.searchInput}
            />
          </View>

          <TouchableOpacity
            style={styles.locationTargetBtn}
            onPress={() =>
              mapRef.current?.animateToRegion(initialRegion, 500)
            }
          >
            <MaterialIcons name="my-location" size={22} color={COLORS.primary || '#5669FF'} />
          </TouchableOpacity>
        </View>

        {/* Danh mục lọc ngang */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesScroll}
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryPill,
                  isActive && { backgroundColor: COLORS.primary || '#5669FF' },
                ]}
                onPress={() => setActiveCategory(cat.id)}
              >
                <FontAwesome5
                  name={cat.icon}
                  size={14}
                  color={isActive ? '#FFFFFF' : cat.color}
                  style={{ marginRight: 8 }}
                />
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </SafeAreaView>

      {/* Card xem nhanh sự kiện được chọn */}
      {selectedEvent && (
        <TouchableOpacity
          style={styles.eventPreviewCard}
          onPress={() => navigation.navigate('EventDetails', { item: selectedEvent })}
          activeOpacity={0.9}
        >
          <Image source={{ uri: selectedEvent.image }} style={styles.cardImage} />

          <View style={styles.cardInfo}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardDate}>{selectedEvent.date}</Text>
              <Ionicons name="bookmark" size={18} color="#EB5757" />
            </View>

            <Text style={styles.cardTitle} numberOfLines={2}>
              {selectedEvent.title}
            </Text>

            <View style={styles.cardLocationRow}>
              <Ionicons name="location" size={14} color="#747688" style={{ marginRight: 4 }} />
              <Text style={styles.cardLocation} numberOfLines={1}>
                {selectedEvent.location}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  map: { width, height },
  topOverlay: {
    position: 'absolute',
    top: StatusBar.currentHeight || 20,
    left: 20,
    right: 20,
  },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  searchBar: {
    flex: 1,
    height: 44,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginHorizontal: 10,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#120D26' },
  locationTargetBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  categoriesScroll: { paddingVertical: 4 },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  categoryText: { fontSize: 14, color: '#747688', fontWeight: '500' },
  categoryTextActive: { color: '#FFFFFF' },

  customPin: {
    padding: 9,
    borderRadius: 14,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },

  eventPreviewCard: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 10,
    flexDirection: 'row',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  cardImage: { width: 80, height: 92, borderRadius: 12, marginRight: 12 },
  cardInfo: { flex: 1, justifyContent: 'space-between' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDate: { fontSize: 12, color: '#5669FF', fontWeight: '600' },
  cardTitle: { fontSize: 14, fontWeight: 'bold', color: '#120D26', marginTop: 4 },
  cardLocationRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  cardLocation: { fontSize: 12, color: '#747688', flex: 1 },
});
