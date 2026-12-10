// src/components/Cloud.tsx
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withRepeat, Easing } from 'react-native-reanimated';
import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface CloudProps {
  style?: any;
  size?: 'small' | 'medium' | 'large';
  speed?: number;
  opacity?: number;
}

export function Cloud({ style, size = 'medium', speed = 30000, opacity = 0.5 }: CloudProps) {
  const translateX = useSharedValue(-100);
  const cloudOpacity = useSharedValue(opacity);

  const sizes = {
    small: { width: 60, height: 35, fontSize: 35 },
    medium: { width: 100, height: 55, fontSize: 55 },
    large: { width: 140, height: 75, fontSize: 75 },
  }[size];

  React.useEffect(() => {
    translateX.value = withRepeat(
      withTiming(SCREEN_WIDTH + 100, { duration: speed, easing: Easing.linear }),
      -1,
      false
    );
  }, [speed, translateX]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: cloudOpacity.value,
  }));

  return (
    <Animated.View style={[styles.container, { ...sizes, ...style }, animatedStyle]}>
      <Text style={styles.cloud}>☁️</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cloud: {
    includeFontPadding: false,
  },
});