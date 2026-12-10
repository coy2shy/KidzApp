// src/components/GreetingHeader.tsx
import React, { useState } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { Star } from './Star';

interface GreetingHeaderProps {
  user: any;
}

export function GreetingHeader({ user }: GreetingHeaderProps) {
  const name = user?.name || 'Friend';
  const avatar = user?.avatar || '🌟';
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(30);

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const greetings = [
    `Good morning, ${name}! ☀️`,
    `Hello ${name}! 👋`,
    `Welcome back, ${name}! ✨`,
    `Hi there, ${name}! 🌈`,
    `Ready to learn, ${name}? 🚀`,
  ];
  
  const [greetingIndex] = useState(() => Math.floor(Math.random() * greetings.length));
  const greeting = greetings[greetingIndex];

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <View style={styles.avatarWrapper}>
        <View style={styles.avatarRing}>
          <Text style={styles.avatarText}>{avatar}</Text>
        </View>
        <Star style={{ top: -8, right: -8 }} size={18} delay={300} />
        <Star style={{ bottom: 40, left: -8 }} size={14} delay={500} />
      </View>
      
      <View style={styles.greetingContainer}>
        <Text style={styles.greetingText}>{greeting}</Text>
        <Text style={styles.subtitleText}>
          Let&apos;s make today amazing! 🌟
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing[4],
  },
  avatarWrapper: {
    position: 'relative',
    alignSelf: 'flex-start',
    marginBottom: theme.spacing[3],
  },
  avatarRing: {
    width: 72,
    height: 72,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.4)',
    ...theme.shadows.md,
  },
  avatarText: {
    fontSize: 36,
    includeFontPadding: false,
  },
  greetingContainer: {},
  greetingText: {
    ...globalStyles.textHeadline,
    color: theme.colors.surface,
    fontSize: 32,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitleText: {
    ...globalStyles.textBodyLarge,
    color: 'rgba(255,255,255,0.9)',
    marginTop: theme.spacing[1],
    fontWeight: theme.typography.fontWeights.medium,
  },
});