import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constants/colors';

const { width, height } = Dimensions.get('window');

const onboardingData = [
  {
    id: '1',
    image: require('../../../assets/images/onboarding1.png'),
    title: 'Explore Upcoming and Nearby Events',
    description:
      'In publishing and graphic design, Lorem is a placeholder text commonly',
  },
  {
    id: '2',
    image: require('../../../assets/images/onboarding2.png'),
    title: 'Web Have Modern Events Calendar Feature',
    description:
      'In publishing and graphic design, Lorem is a placeholder text commonly',
  },
  {
    id: '3',
    image: require('../../../assets/images/onboarding3.png'),
    title: 'To Look Up More Events or Activities Nearby By Map',
    description:
      'In publishing and graphic design, Lorem is a placeholder text commonly',
  },
];

// 1. Thêm prop { navigation } vào đây
export default function OnboardingScreen({ navigation }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef(null);

  const handleScroll = (event) => {
    const slideIndex = Math.round(
      event.nativeEvent.contentOffset.x / width
    );
    setCurrentIndex(slideIndex);
  };

  const handleNext = () => {
    if (currentIndex < onboardingData.length - 1) {
      flatListRef.current?.scrollToIndex({
        index: currentIndex + 1,
        animated: true,
      });
    } else {
      // 2. Chuyển sang màn hình SignIn khi ở slide cuối và bấm "Start"
      navigation.replace('SignIn');
    }
  };

  const handleSkip = () => {
    // 3. Chuyển thẳng sang màn hình SignIn khi bấm "Skip" (UX thông thường)
    navigation.replace('SignIn');
  };

  const renderItem = ({ item }) => (
    <View style={styles.slide}>
      <View style={styles.imageContainer}>
        <Image
          source={item.image}
          style={styles.imageStyle}
          resizeMode="contain"
        />
      </View>

      <View style={styles.bottomCard}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>

        <View style={styles.footerRow}>
          <TouchableOpacity onPress={handleSkip}>
            <Text style={styles.navText}>Skip</Text>
          </TouchableOpacity>

          <View style={styles.paginationContainer}>
            {onboardingData.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  currentIndex === index ? styles.activeDot : styles.inactiveDot,
                ]}
              />
            ))}
          </View>

          <TouchableOpacity onPress={handleNext}>
            <Text style={styles.navText}>
              {currentIndex === onboardingData.length - 1 ? 'Start' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        ref={flatListRef}
        data={onboardingData}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        keyExtractor={(item) => item.id}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  slide: {
    width: width,
    height: '100%',
    justifyContent: 'space-between',
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  imageStyle: {
    width: width * 0.85,
    height: height * 0.45,
  },
  bottomCard: {
    backgroundColor: COLORS.primary,
    borderTopLeftRadius: 48,
    borderTopRightRadius: 48,
    paddingHorizontal: 32,
    paddingTop: 36,
    paddingBottom: 40,
    minHeight: height * 0.38,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.white,
    textAlign: 'center',
    lineHeight: 30,
  },
  description: {
    fontSize: 15,
    color: COLORS.whiteTrans,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 22,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 24,
  },
  navText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    width: 8,
    backgroundColor: COLORS.white,
  },
  inactiveDot: {
    width: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
});
