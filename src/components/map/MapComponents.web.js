import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Bản thay thế cho web: react-native-maps chỉ chạy trên Android/iOS.
export const PROVIDER_GOOGLE = 'google';

export function Marker() {
  return null;
}

export default function MapView({ style }) {
  return (
    <View style={[style, styles.placeholder]}>
      <Ionicons name="map-outline" size={56} color="#AEB6FF" />
      <Text style={styles.title}>Bản đồ chưa hỗ trợ trên web</Text>
      <Text style={styles.sub}>Mở app bằng Expo Go trên Android/iOS để xem bản đồ.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: '#EEF0FF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  title: { fontSize: 16, fontWeight: '600', color: '#120D26', marginTop: 12 },
  sub: { fontSize: 13, color: '#747688', marginTop: 6, textAlign: 'center' },
});
