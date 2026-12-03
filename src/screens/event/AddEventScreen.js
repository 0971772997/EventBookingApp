import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

// Import cấu hình Firebase của bạn
import { db } from '../../config/firebaseConfig';
import { collection, addDoc } from 'firebase/firestore';
import { useCurrentUserProfile } from '../../hooks/useFirestore';

// Màu chủ đạo lấy từ file constants của bạn
const COLORS = {
  primary: '#5669FF',
  white: '#FFFFFF',
};

export default function AddEventScreen({ navigation }) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { user, profile } = useCurrentUserProfile();

  const handleCreateEvent = async () => {
    // 1. Kiểm tra không được để trống các trường quan trọng
    if (!title.trim() || !date.trim() || !location.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập Tên sự kiện, Ngày và Địa điểm!');
      return;
    }

    setIsLoading(true);

    try {
      // 2. Thêm dữ liệu vào bảng 'events' trên Firebase Firestore
      await addDoc(collection(db, 'events'), {
        title: title.trim(),
        date: date.trim(),
        location: location.trim(),
        image: imageUrl.trim() || 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=1000', // Ảnh mặc định nếu bỏ trống
        description: description.trim() || 'Chưa có mô tả cho sự kiện này.',
        attendees: [],
        // Thông tin nhà tổ chức (dùng cho Organizer Profile)
        organizerId: user?.uid || null,
        organizerName: profile?.fullName || null,
        organizerAvatar: profile?.avatar || null,
        createdAt: new Date(),
      });

      Alert.alert('Thành công', 'Sự kiện đã được tạo thành công!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);

    } catch (error) {
      console.error("Lỗi khi thêm sự kiện: ", error);
      Alert.alert('Lỗi', 'Không thể tạo sự kiện. Vui lòng thử lại!');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color="#120D26" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create New Event</Text>
        {/* View trống để căn giữa Title */}
        <View style={{ width: 24 }} /> 
        </View>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        
        {/* Tên sự kiện */}
        <Text style={styles.label}>Event Title</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="text-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="e.g. International Band Music Concert"
            value={title}
            onChangeText={setTitle}
            style={styles.input}
          />
        </View>

        {/* Ngày diễn ra */}
        <Text style={styles.label}>Date & Time</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="calendar-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="e.g. 14 December, 2021"
            value={date}
            onChangeText={setDate}
            style={styles.input}
          />
        </View>

        {/* Địa điểm */}
        <Text style={styles.label}>Location</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="location-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="e.g. 36 Guild Street London, UK"
            value={location}
            onChangeText={setLocation}
            style={styles.input}
          />
        </View>

        {/* Link Ảnh sự kiện */}
        <Text style={styles.label}>Image URL (Optional)</Text>
        <View style={styles.inputContainer}>
          <Ionicons name="image-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="Paste image link here"
            value={imageUrl}
            onChangeText={setImageUrl}
            style={styles.input}
            autoCapitalize="none"
          />
        </View>

        {/* Mô tả chi tiết */}
        <Text style={styles.label}>Description</Text>
        <View style={[styles.inputContainer, { height: 100, alignItems: 'flex-start', paddingTop: 12 }]}>
          <Ionicons name="document-text-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="Event details..."
            value={description}
            onChangeText={setDescription}
            style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Nút Tạo sự kiện */}
        <TouchableOpacity 
          style={styles.primaryButton} 
          onPress={handleCreateEvent}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.primaryButtonText}>CREATE EVENT</Text>
              <View style={styles.arrowCircle}>
                <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
              </View>
            </>
          )}
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#120D26',
  },
  backBtn: {
    padding: 5,
    marginLeft: -5,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 10,
    paddingBottom: 40,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#120D26',
    marginBottom: 8,
    marginTop: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 8,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: '#120D26' },
  primaryButton: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
    position: 'relative',
  },
  primaryButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
    fontSize: 16,
    letterSpacing: 1,
  },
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
