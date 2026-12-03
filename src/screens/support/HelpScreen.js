import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  LayoutAnimation,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ScreenHeader } from '../../components/profile/ProfileParts';

const PRIMARY = '#5669FF';

const FAQS = [
  {
    category: 'Events',
    q: 'Làm sao để tạo một sự kiện mới?',
    a: 'Tại màn hình Home, nhấn nút "+" ở giữa thanh điều hướng, nhập tên, ngày (VD: 14/12/2026), địa điểm rồi nhấn Create.',
  },
  {
    category: 'Events',
    q: 'Vì sao sự kiện của tôi không hiện trên Calendar?',
    a: 'Calendar đọc ngày theo các định dạng như 14/12/2026, 2026-12-14 hoặc 14 December, 2026. Hãy nhập ngày đúng một trong các định dạng này.',
  },
  {
    category: 'Events',
    q: 'Làm sao để lưu sự kiện yêu thích?',
    a: 'Mở chi tiết sự kiện và nhấn biểu tượng bookmark ở góc trên. Danh sách đã lưu nằm ở mục Bookmark trong menu.',
  },
  {
    category: 'Social',
    q: 'Làm sao để nhắn tin cho nhà tổ chức?',
    a: 'Mở hồ sơ nhà tổ chức và nhấn "Messages", hoặc vào mục Message trong menu và nhấn nút "+" để chọn người nhận.',
  },
  {
    category: 'Social',
    q: 'Làm sao để mời bạn bè tham gia sự kiện?',
    a: 'Trong chi tiết sự kiện, nhấn "Invite" và chọn bạn bè. Họ sẽ nhận được thông báo để Accept hoặc Reject.',
  },
  {
    category: 'Account',
    q: 'Tôi quên mật khẩu thì phải làm sao?',
    a: 'Tại màn hình đăng nhập chọn "Forgot Password?", hoặc vào Settings > Change Password để nhận email đặt lại mật khẩu.',
  },
  {
    category: 'Account',
    q: 'Làm sao để đổi ảnh đại diện và sở thích?',
    a: 'Vào My Profile > Edit Profile để cập nhật tên, ảnh đại diện, giới thiệu và sở thích của bạn.',
  },
];

const CATEGORIES = ['All', ...new Set(FAQS.map((f) => f.category))];

export default function HelpScreen({ navigation }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [openIndex, setOpenIndex] = useState(0);

  const list = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQS.filter(
      (f) =>
        (category === 'All' || f.category === category) &&
        (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q))
    );
  }, [search, category]);

  const toggle = (i) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenIndex(openIndex === i ? -1 : i);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Helps & FAQs" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.banner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.bannerTitle}>How can we help you?</Text>
            <Text style={styles.bannerSub}>Tìm câu trả lời cho các thắc mắc thường gặp</Text>
          </View>
          <Ionicons name="help-buoy-outline" size={54} color="#00F8FF" />
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color={PRIMARY} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search questions..."
            placeholderTextColor="#9D9898"
            style={styles.searchInput}
          />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.chip, category === c && styles.chipActive]}
              onPress={() => setCategory(c)}
            >
              <Text style={[styles.chipText, category === c && { color: '#FFF' }]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {list.length === 0 && <Text style={styles.empty}>Không tìm thấy câu hỏi phù hợp.</Text>}

        {list.map((f, i) => {
          const open = openIndex === i;
          return (
            <TouchableOpacity
              key={f.q}
              style={[styles.item, open && styles.itemOpen]}
              activeOpacity={0.8}
              onPress={() => toggle(i)}
            >
              <View style={styles.itemTop}>
                <Text style={styles.question}>{f.q}</Text>
                <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={PRIMARY} />
              </View>
              {open && <Text style={styles.answer}>{f.a}</Text>}
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity style={styles.contact} onPress={() => navigation.navigate('Contact')}>
          <Ionicons name="mail-outline" size={20} color={PRIMARY} />
          <Text style={styles.contactText}>Vẫn cần hỗ trợ? Liên hệ với chúng tôi</Text>
          <Ionicons name="chevron-forward" size={18} color={PRIMARY} />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 18,
    padding: 18,
    marginBottom: 16,
  },
  bannerTitle: { fontSize: 18, fontWeight: '600', color: '#FFF' },
  bannerSub: { fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4DFDF',
    marginBottom: 14,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#120D26' },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: '#F3F4FF',
    marginRight: 8,
  },
  chipActive: { backgroundColor: PRIMARY },
  chipText: { fontSize: 13, color: '#747688', fontWeight: '500' },
  item: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    padding: 14,
    marginBottom: 10,
  },
  itemOpen: { borderColor: '#D6D9F5', backgroundColor: '#FAFAFF' },
  itemTop: { flexDirection: 'row', alignItems: 'center' },
  question: { flex: 1, fontSize: 15, fontWeight: '600', color: '#120D26', marginRight: 8 },
  answer: { fontSize: 14, color: '#747688', lineHeight: 21, marginTop: 8 },
  empty: { textAlign: 'center', color: '#9D9898', marginVertical: 20 },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    backgroundColor: '#EEF0FF',
    marginTop: 12,
  },
  contactText: { flex: 1, fontSize: 14, color: PRIMARY, fontWeight: '600', marginLeft: 10 },
});
