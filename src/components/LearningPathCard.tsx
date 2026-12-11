// src/components/LearningPathCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing } from 'react-native-reanimated';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useScaleOnPress, useBounceIn } from '@/hooks/useAnimations';
import { Star } from './Star';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  grade: string;
  activities: string[];
  completedCount: number;
  totalCount: number;
  color: string;
  gradient: string[];
}

interface LearningPathCardProps {
  path: LearningPath;
  onPress: () => void;
}

export function LearningPathCard({ path, onPress }: LearningPathCardProps) {
  const { onPressIn, onPressOut } = useScaleOnPress(0.98);
  const { start: startBounce } = useBounceIn(600, 100);
  const progressAnim = useSharedValue(0);
  const scaleAnim = useSharedValue(1);

  React.useEffect(() => {
    startBounce();
    progressAnim.value = withTiming(path.completedCount / path.totalCount, { duration: 800, easing: Easing.out(Easing.cubic) });
  }, []);

  const handlePressIn = () => {
    onPressIn();
    scaleAnim.value = withSpring(0.98, { damping: 20, stiffness: 300 });
  };

  const handlePressOut = () => {
    onPressOut();
    scaleAnim.value = withSpring(1, { damping: 15, stiffness: 150 });
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
  }));

  const progressWidth = useAnimatedStyle(() => ({
    width: `${progressAnim.value * 100}%`,
  }));

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={styles.card}
      accessibilityRole="button"
      accessibilityLabel={`${path.title}, ${path.grade} level. ${path.completedCount} of ${path.totalCount} activities completed, ${Math.round((path.completedCount / path.totalCount) * 100)} percent progress`}
      accessibilityHint="Double tap to view learning path"
    >
      <Animated.View style={[animatedStyle, styles.cardInner]}>
        <LinearGradient
          colors={path.gradient as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBg}
        >
          <View style={styles.content}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.iconWrapper}>
                <View
                  style={[
                    styles.iconBg,
                    { backgroundColor: 'rgba(255,255,255,0.25)' },
                  ]}
                >
                  <Text style={{ fontSize: 28 }}>📚</Text>
                </View>
                {/* Floating stars */}
                <Star style={{ top: -8, right: -8 }} size={16} delay={0} />
                <Star style={{ bottom: 40, left: -8 }} size={12} delay={200} />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.pathTitle}>{path.title}</Text>
                <Text style={styles.pathGrade}>{path.grade}</Text>
              </View>
            </View>

            {/* Progress Section */}
            <View style={styles.progressSection}>
              <View style={styles.progressHeader}>
                <Text style={styles.progressLabel}>Progress</Text>
                <Text style={styles.progressPercent}>
                  {Math.round((path.completedCount / path.totalCount) * 100)}%
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <Animated.View style={[styles.progressFill, progressWidth]} />
              </View>
              <Text style={styles.progressDetail}>
                {path.completedCount} of {path.totalCount} activities completed
              </Text>
            </View>

            {/* Next Activity Preview */}
            <View style={styles.nextActivity}>
              <Text style={styles.nextLabel}>Next up</Text>
              <View style={styles.nextActivityCard}>
                <View style={styles.nextActivityIcon}>
                  <Text style={{ fontSize: 20 }}>➡️</Text>
                </View>
                <View style={styles.nextActivityText}>
                  <Text style={styles.nextActivityTitle}>
                    {path.completedCount < path.totalCount
                      ? `Activity ${path.completedCount + 1}`
                      : 'Path Complete! 🎉'}
                  </Text>
                  <Text style={styles.nextActivityDesc}>
                    {path.completedCount < path.totalCount
                      ? 'Tap to continue learning'
                      : 'You\'ve mastered this path!'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{path.totalCount}</Text>
                <Text style={styles.statLabel}>Activities</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>~{path.totalCount * 8} min</Text>
                <Text style={styles.statLabel}>Est. Time</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{Math.round((path.completedCount / path.totalCount) * 100)}%</Text>
                <Text style={styles.statLabel}>Complete</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    shadowColor: theme.colors.shadowStrong,
    shadowOffset: { width: 4, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 20,
    minHeight: 320,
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
  content: {
    flex: 1,
    padding: theme.spacing[5],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing[4],
  },
  iconWrapper: {
    position: 'relative',
    marginRight: theme.spacing[3],
  },
  iconBg: {
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  pathTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 20,
    marginBottom: theme.spacing[1],
  },
  pathGrade: {
    ...globalStyles.textBody,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'capitalize',
  },
  progressSection: {
    marginBottom: theme.spacing[4],
    padding: theme.spacing[3],
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
  },
  progressLabel: {
    ...globalStyles.textBody,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: theme.typography.fontWeights.semibold,
  },
  progressPercent: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: theme.typography.fontWeights.extrabold,
  },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing[2],
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
  },
  progressDetail: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
  },
  nextActivity: {
    marginBottom: theme.spacing[3],
  },
  nextLabel: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: theme.spacing[2],
  },
  nextActivityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing[3],
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  nextActivityIcon: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing[3],
  },
  nextActivityText: {
    flex: 1,
  },
  nextActivityTitle: {
    ...globalStyles.textBody,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
    marginBottom: theme.spacing[1],
  },
  nextActivityDesc: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.15)',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: theme.typography.fontWeights.extrabold,
    marginBottom: 2,
  },
  statLabel: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    textTransform: 'uppercase',
  },
});