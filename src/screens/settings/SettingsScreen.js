import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { sendPasswordResetEmail, signOut } from 'firebase/auth';
import { auth } from '../../config/firebaseConfig';
import { useCurrentUserProfile, useUserSettings } from '../../hooks/useFirestore';
import { updateUserSettings } from '../../services/socialService';
import { ScreenHeader } from '../../components/profile/ProfileParts';

const PRIMARY = '#5669FF';
const APP_VERSION = require('../../../app.json').expo?.version || '1.0.0';

function Row({ icon, label, sub, onPress, right, danger }) {
  return (
    <TouchableOpacity style={styles.row} activeOpacity={onPress ? 0.7 : 1} onPress={onPress}>
      <View style={[styles.rowIcon, danger && { backgroundColor: '#FFF1F1' }]}>
        <Ionicons name={icon} size={20} color={danger ? '#EB5757' : PRIMARY} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, danger && { color: '#EB5757' }]}>{label}</Text>
        {!!sub && <Text style={styles.rowSub}>{sub}</Text>}
      </View>
      {right !== undefined ? right : <Ionicons name="chevron-forward" size={18} color="#C4C4C4" />}
    </TouchableOpacity>
  );
}

export default function SettingsScreen({ navigation }) {
  const { user, profile } = useCurrentUserProfile();
  const settings = useUserSettings(user?.uid);

  // Lưu ngay lên Firestore; giao diện cập nhật lại qua onSnapshot
  const toggle = (key) => (value) => {
    if (!user) return Alert.alert('Thông báo', 'Bạn cần đăng nhập để thay đổi cài đặt.');
    updateUserSettings(user.uid, { [key]: value }).catch(() =>
      Alert.alert('Lỗi', 'Không thể lưu cài đặt.')
    );
  };

  const switchFor = (key) => (
    <Switch
      value={!!settings[key]}
      onValueChange={toggle(key)}
      trackColor={{ false: '#E4DFDF', true: '#AEB6FF' }}
      thumbColor={settings[key] ? PRIMARY : '#FFF'}
    />
  );

  const handleChangePassword = () => {
    if (!user?.email) return Alert.alert('Thông báo', 'Tài khoản không có email.');
    Alert.alert('Change Password', `Gửi link đặt lại mật khẩu tới ${user.email}?`, [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Gửi',
        onPress: () =>
          sendPasswordResetEmail(auth, user.email)
            .then(() => Alert.alert('Thành công', 'Vui lòng kiểm tra hộp thư của bạn.'))
            .catch((e) => Alert.alert('Lỗi', e?.message || 'Không thể gửi email.')),
      },
    ]);
  };

  const handleSignOut = () =>
    Alert.alert('Sign Out', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Huỷ', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut(auth);
          } catch (e) {
            // vẫn quay về màn hình đăng nhập
          }
          navigation.reset({ index: 0, routes: [{ name: 'SignIn' }] });
        },
      },
    ]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Settings" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Account card */}
        <TouchableOpacity
          style={styles.accountCard}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Profile')}
        >
          <Image source={{ uri: profile?.avatar || 'https://i.pravatar.cc/300' }} style={styles.avatar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.accountName}>{profile?.fullName || 'Guest'}</Text>
            <Text style={styles.accountEmail}>{profile?.email || 'Chưa đăng nhập'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#FFF" />
        </TouchableOpacity>

        <Text style={styles.section}>ACCOUNT</Text>
        <View style={styles.group}>
          <Row icon="person-outline" label="Edit Profile" onPress={() => navigation.navigate('EditProfile')} />
          <Row icon="lock-closed-outline" label="Change Password" onPress={handleChangePassword} />
        </View>

        <Text style={styles.section}>NOTIFICATIONS</Text>
        <View style={styles.group}>
          <Row icon="notifications-outline" label="Push Notifications" right={switchFor('pushNotifications')} />
          <Row icon="chatbubble-outline" label="Message Notifications" right={switchFor('messageNotifications')} />
          <Row icon="alarm-outline" label="Event Reminders" right={switchFor('eventReminders')} />
        </View>

        <Text style={styles.section}>SUPPORT</Text>
        <View style={styles.group}>
          <Row icon="help-circle-outline" label="Helps & FAQs" onPress={() => navigation.navigate('Help')} />
          <Row icon="mail-outline" label="Contact Us" onPress={() => navigation.navigate('Contact')} />
          <Row
            icon="information-circle-outline"
            label="About EventHub"
            right={<Text style={styles.version}>v{APP_VERSION}</Text>}
          />
        </View>

        {!!user && (
          <View style={[styles.group, { marginTop: 24 }]}>
            <Row icon="log-out-outline" label="Sign Out" danger onPress={handleSignOut} right={null} />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    borderRadius: 18,
    padding: 16,
    marginTop: 4,
  },
  avatar: { width: 54, height: 54, borderRadius: 27, marginRight: 14, borderWidth: 2, borderColor: '#FFF' },
  accountName: { fontSize: 17, fontWeight: '600', color: '#FFF' },
  accountEmail: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  section: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9D9898',
    letterSpacing: 1,
    marginTop: 24,
    marginBottom: 8,
  },
  group: { backgroundColor: '#FAFAFF', borderRadius: 16, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rowIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#EEF0FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rowLabel: { fontSize: 15, color: '#120D26', fontWeight: '500' },
  rowSub: { fontSize: 12, color: '#747688', marginTop: 2 },
  version: { fontSize: 13, color: '#747688' },
});
