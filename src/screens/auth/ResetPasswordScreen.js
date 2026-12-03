import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../constants/colors'; // Đảm bảo đường dẫn này đúng với project của bạn

export default function ResetPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');

  const handleSend = () => {
    // Xử lý gọi API gửi mã OTP ở đây...
    // Sau đó chuyển sang màn hình Xác thực
    if (email.trim() !== '') {
      navigation.navigate('Verification', { email: email });
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.white }}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={styles.container}
      >
        {/* Nút Back */}
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#120D26" />
        </TouchableOpacity>

        <Text style={styles.title}>Reset Password</Text>
        <Text style={styles.subtitle}>
          Please enter your email address to request a password reset
        </Text>

        {/* Input Email */}
        <View style={styles.inputContainer}>
          <Ionicons name="mail-outline" size={20} color="#747688" style={styles.inputIcon} />
          <TextInput
            placeholder="abc@email.com"
            value={email}
            onChangeText={setEmail}
            style={styles.input}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        {/* Nút Send */}
        <TouchableOpacity style={styles.primaryButton} onPress={handleSend}>
          <Text style={styles.primaryButtonText}>SEND</Text>
          <View style={styles.arrowCircle}>
            <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
          </View>
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    paddingHorizontal: 24, 
    paddingTop: 20 
  },
  backButton: { 
    width: 40, 
    height: 40, 
    justifyContent: 'center', 
    marginBottom: 20 
  },
  title: { 
    fontSize: 24, 
    fontWeight: 'bold', 
    color: '#120D26', 
    marginBottom: 12 
  },
  subtitle: { 
    fontSize: 15, 
    color: '#747688', 
    lineHeight: 25, 
    marginBottom: 30,
    paddingRight: 20
  },
  inputContainer: {
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderColor: '#E4DFDF',
    borderRadius: 12, 
    paddingHorizontal: 14, 
    height: 56, 
    marginBottom: 30,
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: '#120D26' },
  primaryButton: {
    backgroundColor: '#5669FF', // Hoặc COLORS.primary
    height: 56, 
    borderRadius: 14, 
    flexDirection: 'row',
    justifyContent: 'center', 
    alignItems: 'center', 
    position: 'relative',
    shadowColor: '#5669FF',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  primaryButtonText: { 
    color: '#FFF', 
    fontWeight: 'bold', 
    fontSize: 16, 
    letterSpacing: 1 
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
