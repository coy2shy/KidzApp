// src/components/ActivityCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue } from 'react-native-reanimated';
import { Activity, ActivityProgress } from '@/types';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { Star } from './Star';
import { useScaleOnPress, useBounceIn } from '@/hooks/useAnimations';

interface ActivityCardProps {
  activity: Activity;
  progress?: ActivityProgress;
  onPress: () => void;
  size?: 'small' | 'medium' | 'large';
}

export function ActivityCard({ activity, progress, onPress, size = 'medium' }: ActivityCardProps) {
  const { onPressIn, onPressOut, animatedStyle: scaleStyle } = useScaleOnPress(0.96);
  const { start: startBounce, animatedStyle: bounceStyle } = useBounceIn(500);
  
  const completed = progress?.completed ?? false;
  const starsEarned = progress?.starsEarned ?? 0;
  const maxStars = activity.rewards.stars;
  
  const dimensions = {
    small: { width: 140, height: 180, iconSize: 36, titleSize: 14, descSize: 11 },
    medium: { width: 180, height: 220, iconSize: 48, titleSize: 16, descSize: 12 },
    large: { width: 220, height: 260, iconSize: 60, titleSize: 18, descSize: 13 },
  }[size];

  React.useEffect(() => {
    startBounce();
  }, []);

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      activeOpacity={1}
      style={[styles.card, { width: dimensions.width, height: dimensions.height }]}
      accessibilityRole="button"
      accessibilityLabel={`${activity.title}, ${activity.description}. Estimated ${activity.estimatedMinutes} minutes. ${completed ? 'Completed' : 'Not completed'}`}
      accessibilityHint="Double tap to start activity"
    >
      <Animated.View style={[styles.cardInner, scaleStyle, bounceStyle]}>
        {/* Gradient Background */}
        <LinearGradient
          colors={activity.gradient as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBg}
        >
          {/* Top decoration */}
          <View style={styles.cardTop}>
            <View style={styles.categoryBadge}>
              <Text style={{ fontSize: dimensions.iconSize * 0.6 }}>{activity.icon}</Text>
            </View>
            {completed && (
              <View style={styles.completedBadge}>
                <Text style={{ fontSize: 10 }}>✓ Completed</Text>
              </View>
            )}
          </View>

          {/* Main Content */}
          <View style={styles.cardContent}>
            <View style={styles.iconContainer}>
              <Text style={{ fontSize: dimensions.iconSize }}>{activity.icon}</Text>
              
              {/* Floating particles */}
              <Star style={{ top: -10, right: -10 }} size={14} delay={0} />
              <Star style={{ bottom: -10, left: -10 }} size={10} delay={200} />
            </View>

            <View style={styles.textContainer}>
              <Text style={[styles.title, { fontSize: dimensions.titleSize }]}>
                {activity.title}
              </Text>
              <Text style={[styles.description, { fontSize: dimensions.descSize }]}>
                {activity.description}
              </Text>
            </View>

            {/* Stars Row */}
            <View style={styles.starsContainer}>
              {Array.from({ length: maxStars }, (_, i) => (
                <Star key={i} size={12} filled={i < starsEarned} delay={i * 100} />
              ))}
            </View>

            {/* Meta info */}
            <View style={styles.metaContainer}>
              <View style={styles.metaItem}>
                <Text style={styles.metaText}>⏱ {activity.estimatedMinutes} min</Text>
              </View>
              <View style={styles.metaItem}>
                <Text style={styles.metaText}>{activity.difficulty}</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
        
        {/* Bottom glow effect */}
        <View style={styles.bottomGlow} />
        <View style={styles.borderHighlight} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    shadowColor: theme.colors.shadowStrong,
    shadowOffset: { width: 4, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
  cardInner: {
    flex: 1,
    borderRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
  },
  gradientBg: {
    flex: 1,
    borderRadius: theme.borderRadius.xxl,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: theme.spacing[3],
    paddingTop: theme.spacing[4],
  },
  categoryBadge: {
    width: 36,
    height: 36,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedBadge: {
    paddingHorizontal: theme.spacing[2],
    paddingVertical: theme.spacing[1],
    backgroundColor: theme.colors.success[500],
    borderRadius: theme.borderRadius.full,
  },
  cardContent: {
    flex: 1,
    padding: theme.spacing[4],
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconContainer: {
    position: 'relative',
    marginBottom: theme.spacing[3],
  },
  textContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    textAlign: 'center',
    marginBottom: theme.spacing[1],
  },
  description: {
    ...globalStyles.textBody,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: theme.spacing[3],
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
    marginBottom: theme.spacing[3],
  },
  metaContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: theme.spacing[2],
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 10,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  bottomGlow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  borderHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: theme.borderRadius.xxl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    pointerEvents: 'none',
  },
});