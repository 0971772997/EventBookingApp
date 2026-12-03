import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useCurrentUserProfile } from '../../hooks/useFirestore';
import { updateUserProfile, defaultAvatar } from '../../services/socialService';
import { INTERESTS } from '../../constants/interests';
import { ScreenHeader, InterestChips } from '../../components/profile/ProfileParts';

export default function EditProfileScreen({ navigation, route }) {
  const { user, profile, loading } = useCurrentUserProfile();
  const [fullName, setFullName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [about, setAbout] = useState('');
  const [interests, setInterests] = useState([]);
  const [saving, setSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const scrollRef = useRef(null);
  const interestY = useRef(0);
  const didScroll = useRef(false);

  // Điền dữ liệu hiện tại một lần khi hồ sơ tải xong
  useEffect(() => {
    if (profile && !initialized) {
      setFullName(profile.fullName);
      setAvatar(profile.avatar);
      setAbout(profile.about);
      setInterests(profile.interests);
      setInitialized(true);
    }
  }, [profile, initialized]);

  const toggleInterest = (key) =>
    setInterests((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));

  const handleSave = async () => {
    if (!user) return;
    if (!fullName.trim()) {
      Alert.alert('Thông báo', 'Vui lòng nhập họ tên!');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(user.uid, {
        fullName: fullName.trim(),
        avatar: avatar.trim() || defaultAvatar(user.uid),
        about: about.trim(),
        interests,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lưu hồ sơ. Vui lòng thử lại!');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !initialized) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#5669FF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScreenHeader title="Edit Profile" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => {
            if (route.params?.focus === 'interests' && interestY.current && !didScroll.current) {
              didScroll.current = true;
              scrollRef.current?.scrollTo({ y: interestY.current, animated: true });
            }
          }}
        >
          <Image source={{ uri: avatar || defaultAvatar(user?.uid) }} style={styles.avatar} />

          <Text style={styles.label}>Full name</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="person-outline" size={20} color="#747688" style={styles.inputIcon} />
            <TextInput value={fullName} onChangeText={setFullName} style={styles.input} placeholder="Full name" />
          </View>

          <Text style={styles.label}>Avatar URL</Text>
          <View style={styles.inputContainer}>
            <Ionicons name="image-outline" size={20} color="#747688" style={styles.inputIcon} />
            <TextInput
              value={avatar}
              onChangeText={setAvatar}
              style={styles.input}
              placeholder="https://..."
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.label}>About Me</Text>
          <View style={[styles.inputContainer, styles.multiline]}>
            <TextInput
              value={about}
              onChangeText={setAbout}
              style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
              placeholder="Giới thiệu về bạn..."
              multiline
            />
          </View>

          <View onLayout={(e) => (interestY.current = e.nativeEvent.layout.y)}>
            <Text style={styles.label}>Interest</Text>
            <InterestChips
              interests={interests}
              allKeys={INTERESTS.map((i) => i.key)}
              onToggle={toggleInterest}
            />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
            {saving ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveText}>SAVE</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF' },
  content: { paddingHorizontal: 24, paddingBottom: 40 },
  avatar: { width: 96, height: 96, borderRadius: 48, alignSelf: 'center', marginVertical: 12, backgroundColor: '#EEE' },
  label: { fontSize: 14, fontWeight: '600', color: '#120D26', marginTop: 16, marginBottom: 8 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 12,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  multiline: { alignItems: 'flex-start', paddingVertical: 10 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: '#120D26' },
  saveBtn: {
    backgroundColor: '#5669FF',
    height: 56,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
  },
  saveText: { color: '#FFF', fontWeight: 'bold', fontSize: 16, letterSpacing: 1 },
});
