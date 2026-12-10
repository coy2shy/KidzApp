// src/components/Star.tsx
import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, withSpring, Easing, interpolate } from 'react-native-reanimated';
import { theme } from '@/styles/theme';

interface StarProps {
  style?: any;
  size?: number;
  filled?: boolean;
  color?: string;
  delay?: number;
}

export function Star({ style, size = 20, filled = true, color, delay = 0 }: StarProps) {
  const scale = useSharedValue(0);
  const rotation = useSharedValue(0);
  const opacity = useSharedValue(0);

  React.useEffect(() => {
    scale.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 150 }));
    rotation.value = withDelay(delay, withTiming(360, { duration: 2000, easing: Easing.linear }));
    opacity.value = withDelay(delay, withTiming(1, { duration: 300 }));
  }, [delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${interpolate(rotation.value, [0, 360], [0, 360])}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View style={[styles.container, style, animatedStyle]}>
      <Text style={[styles.star, { fontSize: size, color: filled ? (color || theme.colors.secondary[500]) : 'rgba(255,255,255,0.3)' }]}>
        {filled ? '⭐' : '☆'}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    transform: [{ scale: 0 }],
    opacity: 0,
  },
  star: {
    includeFontPadding: false,
  },
});