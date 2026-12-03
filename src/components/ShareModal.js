import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Pressable,
  Share,
  Linking,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

const enc = encodeURIComponent;

// Bottom sheet "Share with friends"
export default function ShareModal({ visible, onClose, content }) {
  const { title = 'EventHub', message = '', url = '' } = content || {};

  const systemShare = async () => {
    try {
      await Share.share({ title, message });
    } catch (e) {
      // người dùng huỷ
    }
  };

  // Mở app qua URL scheme, nếu máy không có app thì dùng bảng chia sẻ hệ thống
  const openOrShare = async (link) => {
    try {
      await Linking.openURL(link);
    } catch (e) {
      await systemShare();
    }
  };

  const options = [
    {
      key: 'copy',
      label: 'Copy Link',
      bg: '#EDEDED',
      icon: <Ionicons name="copy-outline" size={24} color="#5D5D5D" />,
      action: async () => {
        await Clipboard.setStringAsync(url || message);
        Alert.alert('Đã sao chép', 'Liên kết đã được sao chép vào bộ nhớ tạm.');
      },
    },
    {
      key: 'whatsapp',
      label: 'WhatsApp',
      bg: '#25D366',
      icon: <Ionicons name="logo-whatsapp" size={26} color="#FFF" />,
      action: () => openOrShare(`whatsapp://send?text=${enc(message)}`),
    },
    {
      key: 'facebook',
      label: 'Facebook',
      bg: '#1877F2',
      icon: <Ionicons name="logo-facebook" size={26} color="#FFF" />,
      action: () => openOrShare(`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`),
    },
    {
      key: 'messenger',
      label: 'Messenger',
      bg: '#448AFF',
      icon: <MaterialCommunityIcons name="facebook-messenger" size={26} color="#FFF" />,
      action: () => openOrShare(`fb-messenger://share?link=${enc(url)}`),
    },
    {
      key: 'twitter',
      label: 'Twitter',
      bg: '#1DA1F2',
      icon: <Ionicons name="logo-twitter" size={24} color="#FFF" />,
      action: () => openOrShare(`https://twitter.com/intent/tweet?text=${enc(message)}`),
    },
    {
      key: 'instagram',
      label: 'Instagram',
      bg: '#E4405F',
      icon: <Ionicons name="logo-instagram" size={24} color="#FFF" />,
      action: systemShare,
    },
    {
      key: 'skype',
      label: 'Skype',
      bg: '#00AFF0',
      icon: <Ionicons name="logo-skype" size={24} color="#FFF" />,
      action: systemShare,
    },
    {
      key: 'message',
      label: 'Message',
      bg: '#34C759',
      icon: <Ionicons name="chatbubble" size={22} color="#FFF" />,
      action: () =>
        openOrShare(Platform.OS === 'ios' ? `sms:&body=${enc(message)}` : `sms:?body=${enc(message)}`),
    },
  ];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => {}}>
          <View style={styles.handle} />
          <Text style={styles.title}>Share with friends</Text>

          <View style={styles.grid}>
            {options.map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={styles.option}
                activeOpacity={0.7}
                onPress={async () => {
                  await opt.action();
                  onClose();
                }}
              >
                <View style={[styles.iconBox, { backgroundColor: opt.bg }]}>{opt.icon}</View>
                <Text style={styles.optionLabel}>{opt.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelText}>CANCEL</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 34,
  },
  handle: {
    alignSelf: 'center',
    width: 34,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E5E5E5',
    marginBottom: 18,
  },
  title: { fontSize: 22, fontWeight: '500', color: '#120D26', marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  option: { width: '25%', alignItems: 'center', marginBottom: 22 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionLabel: { fontSize: 12, color: '#6B6B6B', marginTop: 8 },
  cancelBtn: {
    backgroundColor: '#E6E6E6',
    height: 56,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 30,
    marginTop: 6,
  },
  cancelText: { fontSize: 16, color: '#4F4F4F', fontWeight: '500', letterSpacing: 1 },
});
