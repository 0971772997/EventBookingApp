import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCurrentUserProfile, useFollowCounts } from '../../hooks/useFirestore';
import {
  ScreenHeader,
  ProfileHeader,
  ExpandableText,
  InterestChips,
  OutlineButton,
} from '../../components/profile/ProfileParts';

export default function ProfileScreen({ navigation }) {
  const { user, profile, loading } = useCurrentUserProfile();
  const { followers, following } = useFollowCounts(user?.uid);

  const goBack = () => (navigation.canGoBack() ? navigation.goBack() : navigation.navigate('MainApp'));

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#5669FF" />
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScreenHeader title="Profile" onBack={goBack} />
        <View style={styles.center}>
          <Ionicons name="person-circle-outline" size={80} color="#C4C4C4" />
          <Text style={styles.guestText}>Bạn cần đăng nhập để xem hồ sơ.</Text>
          <TouchableOpacity style={styles.signInBtn} onPress={() => navigation.navigate('SignIn')}>
            <Text style={styles.signInText}>SIGN IN</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScreenHeader title="Profile" onBack={goBack} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ProfileHeader profile={profile} followers={followers} following={following} />

        <OutlineButton
          icon="create-outline"
          label="Edit Profile"
          style={styles.editBtn}
          onPress={() => navigation.navigate('EditProfile')}
        />

        <Text style={styles.sectionTitle}>About Me</Text>
        <ExpandableText text={profile.about || 'Hãy giới thiệu đôi chút về bản thân bạn.'} />

        <View style={styles.interestHeader}>
          <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Interest</Text>
          <TouchableOpacity
            style={styles.changeBtn}
            onPress={() => navigation.navigate('EditProfile', { focus: 'interests' })}
          >
            <Ionicons name="pencil" size={11} color="#5669FF" />
            <Text style={styles.changeText}>CHANGE</Text>
          </TouchableOpacity>
        </View>
        <InterestChips interests={profile.interests} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  editBtn: { alignSelf: 'center', marginTop: 20, width: 154 },
  sectionTitle: { fontSize: 18, fontWeight: '500', color: '#172B4D', marginTop: 32, marginBottom: 10 },
  interestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 14,
  },
  changeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEF0FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  changeText: { color: '#5669FF', fontSize: 10, fontWeight: '600', marginLeft: 4 },
  guestText: { color: '#747688', fontSize: 15, marginVertical: 16 },
  signInBtn: { backgroundColor: '#5669FF', paddingHorizontal: 40, paddingVertical: 14, borderRadius: 14 },
  signInText: { color: '#FFF', fontWeight: 'bold', letterSpacing: 1 },
});
