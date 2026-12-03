import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  TextInput,
  Dimensions
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PriceRangeSlider from './PriceRangeSlider';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#5669FF',
  white: '#FFFFFF',
  textDark: '#120D26',
  textGray: '#747688',
  bgGray: '#F5F5F5',
  border: '#E6E6E6',
};

const CATEGORIES = [
  { id: 'sports', name: 'Sports', icon: 'basketball' },
  { id: 'music', name: 'Music', icon: 'musical-notes' },
  { id: 'art', name: 'Art', icon: 'color-palette' },
  { id: 'food', name: 'Food', icon: 'restaurant' },
];

const TIME_FILTERS = [
  { id: 'today', name: 'Today' },
  { id: 'tomorrow', name: 'Tomorrow' },
  { id: 'this_week', name: 'This week' },
];

export default function FilterModal({ visible, onClose, onApply }) {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [location, setLocation] = useState('');
  const [priceRange, setPriceRange] = useState([20, 120]);

  const handleReset = () => {
    setSelectedCategory(null);
    setSelectedTime(null);
    setLocation('');
    setPriceRange([20, 120]);
  };

  const handleApply = () => {
    onApply({
      category: selectedCategory,
      time: selectedTime,
      location: location,
      minPrice: priceRange[0],
      maxPrice: priceRange[1],
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          {/* Top handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          <Text style={styles.modalTitle}>Filter</Text>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Categories */}
            <View style={styles.categoriesContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={styles.categoryItem}
                      onPress={() => setSelectedCategory(cat.id)}
                    >
                      <View
                        style={[
                          styles.iconContainer,
                          isSelected ? styles.iconContainerSelected : null,
                        ]}
                      >
                        <Ionicons
                          name={cat.icon}
                          size={24}
                          color={isSelected ? COLORS.white : COLORS.textGray}
                        />
                      </View>
                      <Text
                        style={[
                          styles.categoryText,
                          isSelected ? styles.categoryTextSelected : null,
                        ]}
                      >
                        {cat.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {/* Time & Date */}
            <Text style={styles.sectionTitle}>Time & Date</Text>
            <View style={styles.timeContainer}>
              {TIME_FILTERS.map((time) => {
                const isSelected = selectedTime === time.id;
                return (
                  <TouchableOpacity
                    key={time.id}
                    style={[
                      styles.timeBtn,
                      isSelected ? styles.timeBtnSelected : null,
                    ]}
                    onPress={() => setSelectedTime(time.id)}
                  >
                    <Text
                      style={[
                        styles.timeText,
                        isSelected ? styles.timeTextSelected : null,
                      ]}
                    >
                      {time.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={styles.calendarBtn}>
              <View style={styles.calendarBtnLeft}>
                <Ionicons name="calendar-outline" size={20} color={COLORS.primary} style={{ backgroundColor: '#EEF0FF', padding: 6, borderRadius: 8, overflow: 'hidden'}} />
                <Text style={styles.calendarBtnText}>Choose from calendar</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
            </TouchableOpacity>

            {/* Location */}
            <Text style={styles.sectionTitle}>Location</Text>
            <View style={styles.locationBtn}>
              <View style={styles.locationBtnLeft}>
                <View style={styles.locationIconContainer}>
                  <Ionicons name="location-outline" size={20} color={COLORS.primary} />
                </View>
                <TextInput
                  style={styles.locationInput}
                  placeholder="Enter location (e.g. New York)"
                  value={location}
                  onChangeText={setLocation}
                  placeholderTextColor={COLORS.textGray}
                />
              </View>
            </View>

            {/* Price Range */}
            <View style={styles.priceHeader}>
              <Text style={styles.sectionTitle}>Select price range</Text>
              <Text style={styles.priceValue}>${priceRange[0]}-${priceRange[1]}</Text>
            </View>
            <View style={styles.sliderContainer}>
              <PriceRangeSlider
                sliderWidth={width - 40}
                min={20}
                max={120}
                onValuesChange={setPriceRange}
              />
            </View>
            
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.actionContainer}>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetBtnText}>RESET</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyBtnText}>APPLY</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
    maxHeight: '90%',
  },
  handleContainer: {
    alignItems: 'center',
    marginBottom: 10,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#E0E0E0',
    borderRadius: 2,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 20,
  },
  categoriesContainer: {
    marginBottom: 24,
  },
  categoryItem: {
    alignItems: 'center',
    marginRight: 20,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainerSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  categoryText: {
    fontSize: 14,
    color: COLORS.textGray,
  },
  categoryTextSelected: {
    color: COLORS.textDark,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.textDark,
    marginBottom: 16,
  },
  timeContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  timeBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: 12,
  },
  timeBtnSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  timeText: {
    fontSize: 14,
    color: COLORS.textGray,
  },
  timeTextSelected: {
    color: COLORS.white,
    fontWeight: '500',
  },
  calendarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
    width: '70%'
  },
  calendarBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarBtnText: {
    fontSize: 15,
    color: COLORS.textDark,
    marginLeft: 12,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 24,
  },
  locationBtnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIconContainer: {
    backgroundColor: '#EEF0FF',
    padding: 10,
    borderRadius: 12,
  },
  locationInput: {
    fontSize: 15,
    color: COLORS.textDark,
    marginLeft: 12,
    flex: 1,
  },
  priceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  priceValue: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  sliderContainer: {
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 10,
  },
  customMarker: {
    height: 24,
    width: 24,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  resetBtn: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  resetBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.textDark,
  },
  applyBtn: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  applyBtnText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
