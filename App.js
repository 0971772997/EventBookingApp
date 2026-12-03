import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';

// Import các màn hình
import SplashScreen from './src/screens/onboarding/SplashScreen';
import OnboardingScreen from './src/screens/onboarding/OnboardingScreen';
import SignInScreen from './src/screens/auth/SignInScreen';
import SignUpScreen from './src/screens/auth/SignUpScreen';
import ResetPasswordScreen from './src/screens/auth/ResetPasswordScreen';
import VerificationScreen from './src/screens/auth/VerificationScreen';
import NewPasswordScreen from './src/screens/auth/NewPasswordScreen';
import HomeScreen from './src/screens/home/HomeScreen';
import EventDetailsScreen from './src/screens/event/EventDetailsScreen';
import MapScreen from './src/screens/map/MapScreen';
import AddEventScreen from './src/screens/event/AddEventScreen';
import EventsScreen from './src/screens/event/EventsScreen';
import SearchScreen from './src/screens/event/SearchScreen';
import ProfileScreen from './src/screens/profile/ProfileScreen';
import EditProfileScreen from './src/screens/profile/EditProfileScreen';
import OrganizerProfileScreen from './src/screens/profile/OrganizerProfileScreen';
import NotificationScreen from './src/screens/notification/NotificationScreen';
import MessageListScreen from './src/screens/message/MessageListScreen';
import ChatScreen from './src/screens/message/ChatScreen';
import CalendarScreen from './src/screens/calendar/CalendarScreen';
import BookmarkScreen from './src/screens/bookmark/BookmarkScreen';
import SettingsScreen from './src/screens/settings/SettingsScreen';
import ContactUsScreen from './src/screens/support/ContactUsScreen';
import HelpScreen from './src/screens/support/HelpScreen';

import CustomDrawer from './src/components/CustomDrawer';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerStyle: { width: '75%' },
      }}
    >
      <Drawer.Screen name="Home" component={HomeScreen} />
    </Drawer.Navigator>
  );
}

export default function App() {
  const [isShowSplash, setIsShowSplash] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (isShowSplash) {
    return (
      <SafeAreaProvider>
        <SplashScreen />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Onboarding">
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="SignIn" component={SignInScreen} />
        <Stack.Screen name="SignUp" component={SignUpScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
        <Stack.Screen name="Verification" component={VerificationScreen} />
        <Stack.Screen name="NewPassword" component={NewPasswordScreen} />

        {/* Navigation chính */}
        <Stack.Screen name="MainApp" component={DrawerNavigator} />

        {/* Màn hình Event Details, Map và AddEvent */}
        <Stack.Screen name="EventDetails" component={EventDetailsScreen} />
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="AddEvent" component={AddEventScreen} />
        <Stack.Screen name="AllEvents" component={EventsScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />

        {/* Profile, Organizer Profile & Notification */}
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="OrganizerProfile" component={OrganizerProfileScreen} />
        <Stack.Screen name="Notification" component={NotificationScreen} />

        {/* Message, Calendar, Bookmark, Settings, Contact & Help */}
        <Stack.Screen name="Message" component={MessageListScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="Calendar" component={CalendarScreen} />
        <Stack.Screen name="Bookmark" component={BookmarkScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Contact" component={ContactUsScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
      </Stack.Navigator>
    </NavigationContainer>
    </SafeAreaProvider>
  );
} 