// src/components/StatsBar.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing, interpolate } from 'react-native-reanimated';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { Star } from './Star';

interface StatsBarProps {
  user: any;
}

function StatCardItem({ stat, index }: { stat: { label: string; value: string; icon: string; color: string; gradient: string[] }; index: number }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  React.useEffect(() => {
    opacity.value = withDelay(500 + index * 100, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(500 + index * 100, withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) }));
  }, [index, opacity, translateY]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      key={stat.label}
      style={[
        styles.statCard,
        { borderColor: stat.color + '40' },
        cardStyle,
      ]}
    >
      <View style={styles.statIconWrapper}>
        <View
          style={[
            styles.statIconBg,
            { backgroundColor: stat.color + '20' },
          ]}
        >
          <Text style={{ fontSize: 20 }}>{stat.icon}</Text>
        </View>
        <Star style={{ top: -6, right: -6 }} size={14} delay={500 + index * 100} />
      </View>
      <View style={styles.statContent}>
        <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
        <Text style={styles.statLabel}>{stat.label}</Text>
      </View>
    </Animated.View>
  );
}

export function StatsBar({ user: _user }: StatsBarProps) {
  const stats = [
    { label: 'Stars', value: '127', icon: '⭐', color: theme.colors.secondary[500], gradient: theme.gradients.secondary },
    { label: 'Streak', value: '7', icon: '🔥', color: theme.colors.warning, gradient: ['#F59E0B', '#FBBF24'] },
    { label: 'Minutes', value: '42', icon: '⏱', color: theme.colors.primary[500], gradient: theme.gradients.primary },
    { label: 'Badges', value: '5', icon: '🏆', color: theme.colors.purple[500], gradient: theme.gradients.purple },
  ];

  const containerAnim = useSharedValue(0);

  React.useEffect(() => {
    containerAnim.value = withDelay(400, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, [containerAnim]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: containerAnim.value,
    transform: [{ translateY: interpolate(containerAnim.value, [0, 1], [20, 0]) }],
  }));

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      {stats.map((stat, index) => (
        <StatCardItem key={stat.label} stat={stat} index={index} />
      ))}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: theme.spacing[3],
  },
  statCard: {
    flex: 1,
    padding: theme.spacing[3],
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    alignItems: 'center',
    gap: theme.spacing[2],
    minWidth: 70,
  },
  statIconWrapper: {
    position: 'relative',
  },
  statIconBg: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statContent: {
    alignItems: 'center',
  },
  statValue: {
    ...globalStyles.textTitle,
    fontSize: 20,
    fontWeight: theme.typography.fontWeights.extrabold,
    lineHeight: 24,
  },
  statLabel: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});
