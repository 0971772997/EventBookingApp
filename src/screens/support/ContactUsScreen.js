import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCurrentUserProfile } from '../../hooks/useFirestore';
import { sendContactMessage } from '../../services/chatService';
import { ScreenHeader } from '../../components/profile/ProfileParts';

const PRIMARY = '#5669FF';
const SUBJECTS = ['General', 'Event issue', 'Payment', 'Account', 'Feedback'];

const CHANNELS = [
  { icon: 'mail-outline', label: 'Email', value: 'support@eventhub.app', url: 'mailto:support@eventhub.app', color: '#5669FF' },
  { icon: 'call-outline', label: 'Hotline', value: '1900 1234', url: 'tel:19001234', color: '#29D697' },
  { icon: 'globe-outline', label: 'Website', value: 'eventbookingapp-72e93.web.app', url: 'https://eventbookingapp-72e93.web.app', color: '#F59762' },
];

export default function ContactUsScreen({ navigation }) {
  const { user, profile } = useCurrentUserProfile();
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!user) return Alert.alert('Thông báo', 'Bạn cần đăng nhập để gửi liên hệ.');
    if (message.trim().length < 10) {
      return Alert.alert('Thông báo', 'Vui lòng nhập nội dung (ít nhất 10 ký tự).');
    }
    setSending(true);
    try {
      await sendContactMessage(profile, { subject, message });
      setMessage('');
      Alert.alert('Đã gửi', 'Cảm ơn bạn! Chúng tôi sẽ phản hồi sớm nhất.');
    } catch (e) {
      Alert.alert('Lỗi', 'Không thể gửi liên hệ. Vui lòng thử lại.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Contact Us" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.intro}>
            Có câu hỏi hoặc cần hỗ trợ? Liên hệ trực tiếp hoặc gửi tin nhắn cho đội ngũ EventHub.
          </Text>

          {CHANNELS.map((c) => (
            <TouchableOpacity
              key={c.label}
              style={styles.channel}
              activeOpacity={0.8}
              onPress={() => Linking.openURL(c.url).catch(() => {})}
            >
              <View style={[styles.channelIcon, { backgroundColor: `${c.color}1A` }]}>
                <Ionicons name={c.icon} size={22} color={c.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.channelLabel}>{c.label}</Text>
                <Text style={styles.channelValue}>{c.value}</Text>
              </View>
              <Ionicons name="open-outline" size={18} color="#C4C4C4" />
            </TouchableOpacity>
          ))}

          <Text style={styles.label}>Subject</Text>
          <View style={styles.chips}>
            {SUBJECTS.map((s) => (
              <TouchableOpacity
                key={s}
                style={[styles.chip, subject === s && styles.chipActive]}
                onPress={() => setSubject(s)}
              >
                <Text style={[styles.chipText, subject === s && { color: '#FFF' }]}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Message</Text>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder="Write your message..."
            placeholderTextColor="#9D9898"
            multiline
            textAlignVertical="top"
            style={styles.textArea}
          />

          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={sending}>
            {sending ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <>
                <Text style={styles.sendText}>SEND MESSAGE</Text>
                <View style={styles.sendArrow}>
                  <Ionicons name="arrow-forward" size={16} color="#FFF" />
                </View>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  intro: { fontSize: 15, color: '#747688', lineHeight: 23, marginBottom: 16 },
  channel: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#F0F0F0',
    marginBottom: 10,
  },
  channelIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  channelLabel: { fontSize: 13, color: '#747688' },
  channelValue: { fontSize: 15, fontWeight: '600', color: '#120D26', marginTop: 2 },
  label: { fontSize: 16, fontWeight: '600', color: '#120D26', marginTop: 20, marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E4DFDF',
    marginRight: 8,
    marginBottom: 8,
  },
  chipActive: { backgroundColor: PRIMARY, borderColor: PRIMARY },
  chipText: { fontSize: 13, color: '#747688' },
  textArea: {
    height: 140,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E4DFDF',
    padding: 14,
    fontSize: 15,
    color: '#120D26',
  },
  sendBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PRIMARY,
    height: 58,
    borderRadius: 15,
    marginTop: 28,
  },
  sendText: { color: '#FFF', fontSize: 16, fontWeight: '500', letterSpacing: 1 },
  sendArrow: {
    position: 'absolute',
    right: 14,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#3D56F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
