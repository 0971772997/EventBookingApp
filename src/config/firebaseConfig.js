import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Thông tin cấu hình Firebase thực tế từ project EventHub
const firebaseConfig = {
  apiKey: "AIzaSyChru13IVBSg_GsvurHK_eotIptGeQMJeg",
  authDomain: "eventbookingapp-72e93.firebaseapp.com",
  projectId: "eventbookingapp-72e93",
  storageBucket: "eventbookingapp-72e93.firebasestorage.app",
  messagingSenderId: "213128825721",
  appId: "1:213128825721:web:6575b3846a7b8df67dbda8",
  measurementId: "G-5YS2ESN7C5"
};

// Kiểm tra và khởi tạo App để tránh lỗi app/duplicate-app
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Khởi tạo Firestore
export const db = getFirestore(app);

// Khởi tạo Auth an toàn với AsyncStorage
let auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch (e) {
  auth = getAuth(app);
}

export { auth };
export default app;