import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebaseConfig';
import {
  useCurrentUserProfile,
  useUnreadMessageCount,
  useUnreadNotificationCount,
} from '../hooks/useFirestore';

// Các màn hình đã có trong Stack navigator
const AVAILABLE_SCREENS = [
  'Profile',
  'Notification',
  'Message',
  'Calendar',
  'Bookmark',
  'Contact',
  'Settings',
  'Help',
];

export default function CustomDrawer(props) {
  const { navigation } = props;
  const { user, profile } = useCurrentUserProfile();
  const unreadCount = useUnreadNotificationCount(user?.uid);
  const unreadMessages = useUnreadMessageCount(user?.uid);

  const menuItems = [
    { icon: 'person-outline', label: 'My Profile', screen: 'Profile' },
    {
      icon: 'notifications-outline',
      label: 'Notification',
      screen: 'Notification',
      badge: unreadCount > 0 ? String(unreadCount) : null,
    },
    {
      icon: 'chatbox-ellipses-outline',
      label: 'Message',
      screen: 'Message',
      badge: unreadMessages > 0 ? String(unreadMessages) : null,
    },
    { icon: 'calendar-outline', label: 'Calendar', screen: 'Calendar' },
    { icon: 'bookmark-outline', label: 'Bookmark', screen: 'Bookmark' },
    { icon: 'mail-outline', label: 'Contact Us', screen: 'Contact' },
    { icon: 'settings-outline', label: 'Settings', screen: 'Settings' },
    { icon: 'help-circle-outline', label: 'Helps & FAQs', screen: 'Help' },
    { icon: 'log-out-outline', label: 'Sign Out', screen: 'SignIn' },
  ];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Avatar & Name */}
        <View style={styles.profileSection}>
          <Image
            source={{ uri: profile?.avatar || 'https://i.pravatar.cc/300' }}
            style={styles.avatar}
          />
          <Text style={styles.userName}>{profile?.fullName || 'Guest'}</Text>
        </View>

        {/* Menu Items */}
        <View style={styles.menuList}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.menuItem}
              onPress={async () => {
                if (item.screen === 'SignIn') {
                  try {
                    await signOut(auth);
                  } catch (e) {
                    // vẫn quay về màn hình đăng nhập
                  }
                  navigation.replace('SignIn');
                } else if (AVAILABLE_SCREENS.includes(item.screen)) {
                  navigation.closeDrawer();
                  navigation.navigate(item.screen);
                } else {
                  Alert.alert('Thông báo', `Chức năng ${item.label} đang phát triển`);
                }
              }}
            >
              <Ionicons name={item.icon} size={22} color="#747688" style={styles.menuIcon} />
              <Text style={styles.menuLabel}>{item.label}</Text>
              
              {item.badge && (
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{item.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Upgrade Pro Button */}
      <View style={styles.footerContainer}>
        <TouchableOpacity style={styles.upgradeBtn}>
          <Ionicons name="ribbon-outline" size={20} color="#00F8FF" />
          <Text style={styles.upgradeText}>Upgrade Pro</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF', paddingTop: 50 },
  scrollContent: { paddingHorizontal: 20 },
  profileSection: { marginBottom: 30, marginTop: 10 },
  avatar: { width: 60, height: 60, borderRadius: 30, marginBottom: 12 },
  userName: { fontSize: 19, fontWeight: 'bold', color: '#120D26' },
  menuList: { marginTop: 10 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  menuIcon: { marginRight: 16, width: 24 },
  menuLabel: { flex: 1, fontSize: 16, color: '#120D26', fontWeight: '500' },
  badgeContainer: {
    backgroundColor: '#F56B3F',
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  footerContainer: { padding: 20, marginBottom: 20 },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E6F9F9',
    paddingVertical: 12,
    borderRadius: 12,
  },
  upgradeText: { marginLeft: 8, color: '#00B2B8', fontWeight: 'bold', fontSize: 14 },
});