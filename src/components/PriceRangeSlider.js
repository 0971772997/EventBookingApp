import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, PanResponder, Animated, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#5669FF',
  white: '#FFFFFF',
  border: '#E6E6E6',
};

const THUMB_SIZE = 24;

export default function PriceRangeSlider({ sliderWidth, min = 20, max = 120, onValuesChange }) {
  const [leftValue, setLeftValue] = useState(min);
  const [rightValue, setRightValue] = useState(max);

  const trackWidth = sliderWidth;
  const range = max - min;
  
  // Convert value to position
  const valToPos = (val) => ((val - min) / range) * (trackWidth - THUMB_SIZE);
  // Convert position to value
  const posToVal = (pos) => min + Math.round((pos / (trackWidth - THUMB_SIZE)) * range);

  const panLeft = useRef(new Animated.Value(valToPos(min))).current;
  const panRight = useRef(new Animated.Value(valToPos(max))).current;

  // We need refs to store current positions synchronously
  const leftPos = useRef(valToPos(min));
  const rightPos = useRef(valToPos(max));

  panLeft.addListener(({ value }) => { leftPos.current = value; });
  panRight.addListener(({ value }) => { rightPos.current = value; });

  const leftPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        let newX = leftPos.current + gestureState.dx;
        if (newX < 0) newX = 0;
        if (newX > rightPos.current - THUMB_SIZE) newX = rightPos.current - THUMB_SIZE;
        panLeft.setValue(newX);
        
        const newVal = posToVal(newX);
        if (newVal !== leftValue) {
          setLeftValue(newVal);
          onValuesChange([newVal, rightValue]);
        }
      },
      onPanResponderRelease: () => {
        panLeft.extractOffset();
      },
      onPanResponderGrant: () => {
        panLeft.setOffset(leftPos.current);
        panLeft.setValue(0);
      }
    })
  ).current;

  const rightPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (evt, gestureState) => {
        let newX = rightPos.current + gestureState.dx;
        if (newX > trackWidth - THUMB_SIZE) newX = trackWidth - THUMB_SIZE;
        if (newX < leftPos.current + THUMB_SIZE) newX = leftPos.current + THUMB_SIZE;
        panRight.setValue(newX);

        const newVal = posToVal(newX);
        if (newVal !== rightValue) {
          setRightValue(newVal);
          onValuesChange([leftValue, newVal]);
        }
      },
      onPanResponderRelease: () => {
        panRight.extractOffset();
      },
      onPanResponderGrant: () => {
        panRight.setOffset(rightPos.current);
        panRight.setValue(0);
      }
    })
  ).current;

  return (
    <View style={[styles.container, { width: trackWidth }]}>
      <View style={styles.trackBackground} />
      
      <Animated.View
        style={[
          styles.trackActive,
          {
            left: panLeft,
            width: Animated.subtract(panRight, panLeft),
          },
        ]}
      />

      <Animated.View
        {...leftPanResponder.panHandlers}
        style={[styles.thumb, { left: panLeft }]}
      >
        <Ionicons name="chevron-back" size={10} color={COLORS.primary} style={{ marginRight: -4 }} />
        <Ionicons name="chevron-forward" size={10} color={COLORS.primary} style={{ marginLeft: -4 }} />
      </Animated.View>

      <Animated.View
        {...rightPanResponder.panHandlers}
        style={[styles.thumb, { left: panRight }]}
      >
        <Ionicons name="chevron-back" size={10} color={COLORS.primary} style={{ marginRight: -4 }} />
        <Ionicons name="chevron-forward" size={10} color={COLORS.primary} style={{ marginLeft: -4 }} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 40,
    justifyContent: 'center',
    position: 'relative',
  },
  trackBackground: {
    height: 4,
    backgroundColor: COLORS.border,
    borderRadius: 2,
    position: 'absolute',
    width: '100%',
  },
  trackActive: {
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    position: 'absolute',
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: THUMB_SIZE / 2,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.primary,
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});
