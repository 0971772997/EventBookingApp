import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors';

// Import Firebase Auth & Firestore
import { auth, db } from '../../config/firebaseConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { defaultAvatar } from '../../services/socialService';

export default function SignUpScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSignUp = async () => {
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không trùng khớp!');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự!');
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email.trim().toLowerCase(),
        password
      );
      const user = userCredential.user;

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        avatar: defaultAvatar(user.uid),
        about: '',
        interests: [],
        createdAt: new Date(),
      });

      Alert.alert(
        'Thành công',
        'Đăng ký tài khoản thành công! Vui lòng đăng nhập.',
        [
          {
            text: 'Đăng nhập ngay',
            onPress: () => {
              navigation.navigate('SignIn', { registeredEmail: email.trim().toLowerCase() });
            },
          },
        ]
      );
    } catch (error) {
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert(
          'Email đã tồn tại',
          'Email này đã được sử dụng. Bạn có muốn chuyển sang màn hình Đăng nhập?',
          [
            { text: 'Nhập email khác', style: 'cancel' },
            {
              text: 'Đăng nhập',
              onPress: () =>
                navigation.navigate('SignIn', { registeredEmail: email.trim().toLowerCase() }),
            },
          ]
        );
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Lỗi', 'Định dạng email không hợp lệ!');
      } else {
        Alert.alert('Lỗi đăng ký', error.message || 'Có lỗi xảy ra!');
      }
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS?.white || '#FFFFFF' }}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#120D26" />
        </TouchableOpacity>

        <Text style={styles.title}>Sign up</Text>

        <View style={styles.inputContainer}>
          <Ionicons name="person-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="Full name"
            placeholderTextColor="#747688"
            value={fullName}
            onChangeText={setFullName}
            style={styles.input}
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="abc@email.com"
            placeholderTextColor="#747688"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="Your password"
            placeholderTextColor="#747688"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={styles.input}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <Ionicons
              name={showPassword ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color="#747688"
            />
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          <Ionicons name="lock-closed-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="Confirm password"
            placeholderTextColor="#747688"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showConfirmPassword}
            style={styles.input}
          />
          <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
            <Ionicons
              name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color="#747688"
            />
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleSignUp}>
          <Text style={styles.primaryButtonText}>SIGN UP</Text>
          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={16} color={COLORS?.white || '#FFFFFF'} />
          </View>
        </TouchableOpacity>

        <Text style={styles.orText}>OR</Text>

        <TouchableOpacity
          style={styles.socialButton}
          onPress={() => Alert.alert('Thông báo', 'Chức năng đăng nhập Google đang phát triển')}
        >
          <Ionicons name="logo-google" size={20} color="#EA4335" style={{ marginRight: 12 }} />
          <Text style={styles.socialText}>Login with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.socialButton}
          onPress={() => Alert.alert('Thông báo', 'Chức năng đăng nhập Facebook đang phát triển')}
        >
          <Ionicons name="logo-facebook" size={20} color="#1877F2" style={{ marginRight: 12 }} />
          <Text style={styles.socialText}>Login with Facebook</Text>
        </TouchableOpacity>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
            <Text style={styles.linkText}>Sign in</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  backButton: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#120D26',
    marginBottom: 24,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E4DFDF',
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
    marginBottom: 16,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 14, color: '#120D26' },
  primaryButton: {
    backgroundColor: COLORS?.primary || '#5669FF',
    height: 56,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    position: 'relative',
  },
  primaryButtonText: {
    color: COLORS?.white || '#FFFFFF',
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
  orText: {
    textAlign: 'center',
    color: '#9D9898',
    fontWeight: 'bold',
    marginVertical: 18,
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E4DFDF',
    marginBottom: 12,
  },
  socialText: {
    fontSize: 14,
    color: '#120D26',
    fontWeight: '500',
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  footerText: { color: '#120D26', fontSize: 14 },
  linkText: { color: COLORS?.primary || '#5669FF', fontSize: 14, fontWeight: 'bold' },
});
