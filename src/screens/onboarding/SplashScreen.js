import { View, Text, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';

export default function SplashScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.logoContainer}>
        {/* Logo Text hiển thị thương hiệu eventHub */}
        <View style={styles.brandRow}>
          <View style={styles.iconCircle}>
            <Text style={styles.iconText}>e</Text>
          </View>
          <Text style={styles.logoTextMain}>vent</Text>
          <Text style={styles.logoTextSub}>Hub</Text>
        </View>
      </View>

      {/* Vòng xoay tải dữ liệu ở phía dưới */}
      <ActivityIndicator
        size="small"
        color={COLORS.primary}
        style={styles.loader}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 2,
  },
  iconText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: -2,
  },
  logoTextMain: {
    fontSize: 35,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  logoTextSub: {
    fontSize: 35,
    fontWeight: 'bold',
    color: COLORS.cyan,
  },
  loader: {
    position: 'absolute',
    bottom: 50,
  },
});
