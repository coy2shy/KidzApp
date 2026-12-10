// src/screens/HomeScreen.tsx
import React, { useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing, interpolate } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useBounceIn, useFadeIn } from '@/hooks/useAnimations';
import { ActivityCard } from '@/components/ActivityCard';
import { LearningPathCard } from '@/components/LearningPathCard';
import { StatsBar } from '@/components/StatsBar';
import { GreetingHeader } from '@/components/GreetingHeader';
import { CategoryRow } from '@/components/CategoryRow';
import { Star } from '@/components/Star';
import { Cloud } from '@/components/Cloud';
import { UserProfile } from '@/types';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function HomeScreen() {
  const { state, updateCurrentUser } = useApp();
  const user = state.currentUser;
  
  const scrollY = useSharedValue(0);
  const headerHeight = useSharedValue(280);
  
  const { start: startStagger } = useStaggeredAnimations(4, 100, 500);
  const { scaleAnim, opacityAnim, start: startBounce } = useBounceIn(600, 200);

  useEffect(() => {
    startStagger();
    startBounce();
    
    if (user) {
      updateCurrentUser({ lastActiveAt: new Date() });
    }
  }, []);

  const scrollHandler = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    scrollY.value = event.nativeEvent.contentOffset.y;
    headerHeight.value = Math.max(140, 280 - scrollY.value);
  };

  const headerStyle = useAnimatedStyle(() => {
    const translateY = interpolate(scrollY.value, [0, 140], [0, -140]);
    const opacity = interpolate(scrollY.value, [0, 100], [1, 0.3]);
    return {
      transform: [{ translateY }],
      opacity,
    };
  });

  const gradientColors = theme.gradients.rainbow as unknown as readonly [string, string, ...string[]];

  return (
    <Animated.View style={styles.container}>
      {/* Animated Background */}
      <Animated.View style={styles.background}>
        <Cloud style={{ top: 40, left: -50, opacity: 0.6 }} size="large" speed={30000} />
        <Cloud style={{ top: 80, right: -80, opacity: 0.4 }} size="medium" speed={40000} />
        <Cloud style={{ top: 180, left: -30, opacity: 0.5 }} size="small" speed={50000} />
      </Animated.View>

      <ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header Section */}
        <Animated.View style={[styles.header, headerStyle]}>
          <LinearGradient
            colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              <GreetingHeader user={user} />
              <StatsBar user={user} />
            </View>
            
            {/* Floating decorative elements */}
            <Star style={{ top: 20, right: 30 }} size={24} delay={0} />
            <Star style={{ top: 60, right: 10 }} size={16} delay={200} />
            <Star style={{ bottom: 40, left: 20 }} size={20} delay={400} />
            <Star style={{ bottom: 80, right: 50 }} size={12} delay={600} />
          </LinearGradient>
        </Animated.View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Continue Learning Path */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Continue Learning</Text>
              <Text style={styles.sectionSubtitle}>Pick up where you left off</Text>
            </View>
            <LearningPathCard
              path={{
                id: 'path-reading-1',
                title: 'Reading Adventures',
                description: 'Master phonics and early reading',
                grade: user?.grade || 'prek',
                activities: ['abc-trace', 'phonics-match', 'sight-words'],
                completedCount: 2,
                totalCount: 8,
                color: theme.colors.primary[500],
                gradient: theme.gradients.primary,
              }}
              onPress={() => router.push('/(tabs)/activities')}
            />
          </View>

          {/* Categories */}
          <CategoryRow
            title="Explore by Subject"
            subtitle="Fun activities for every interest"
            categories={[
              { id: 'abc', title: 'ABCs', icon: '🔤', color: theme.colors.primary[500], gradient: theme.gradients.primary as string[], count: 26 },
              { id: 'math', title: 'Numbers', icon: '🔢', color: theme.colors.success[500], gradient: theme.gradients.success as string[], count: 20 },
              { id: 'reading', title: 'Reading', icon: '📚', color: theme.colors.accent[500], gradient: theme.gradients.accent as string[], count: 15 },
              { id: 'logic', title: 'Puzzles', icon: '🧩', color: theme.colors.purple[500], gradient: theme.gradients.purple as string[], count: 12 },
              { id: 'creativity', title: 'Art', icon: '🎨', color: theme.colors.secondary[500],     gradient: theme.gradients.secondary, count: 10 },
              { id: 'world', title: 'World', icon: '🌍', color: theme.colors.info, gradient: ['#06B6D4', '#22D3EE'], count: 8 },
            ]}
          />

          {/* Recommended Activities */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recommended for You</Text>
              <Text style={styles.sectionSubtitle}>Hand-picked based on your progress</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.activityList}
            >
              <ActivityCard
                activity={{
                  id: 'abc-trace',
                  title: 'Letter Tracing',
                  description: 'Trace letters A-Z with fun animations',
                  category: 'abc',
                  grade: 'prek',
                  difficulty: 'easy',
                  estimatedMinutes: 5,
                  icon: '✏️',
                  color: theme.colors.primary[500],
                  gradient: theme.gradients.primary,
                  content: { type: 'trace', data: {}, instructions: 'Trace each letter with your finger' },
                  rewards: { stars: 3, coins: 10 },
                }}
                progress={{ 
                  id: 'p1', userId: 'u1', activityId: 'abc-trace', 
                  completed: true, score: 100, starsEarned: 3, timeSpent: 5, 
                  completedAt: new Date(), attempts: 1, bestScore: 100 
                }}
                onPress={() => router.push({ pathname: '/activity-detail/[id]', params: { id: 'abc-trace' } })}
              />
              <ActivityCard
                activity={{
                  id: 'count-1-10',
                  title: 'Count 1-10',
                  description: 'Count objects and match numbers',
                  category: 'math',
                  grade: 'prek',
                  difficulty: 'easy',
                  estimatedMinutes: 7,
                  icon: '🔢',
                  color: theme.colors.success[500],
                  gradient: theme.gradients.success,
                  content: { type: 'count', data: {}, instructions: 'Count the items and tap the right number' },
                  rewards: { stars: 3, coins: 15 },
                }}
                progress={{ 
                  id: 'p2', userId: 'u1', activityId: 'count-1-10', 
                  completed: false, score: 0, starsEarned: 0, timeSpent: 0, 
                  attempts: 0, bestScore: 0 
                }}
                onPress={() => router.push({ pathname: '/activity-detail/[id]', params: { id: 'count-1-10' } })}
              />
              <ActivityCard
                activity={{
                  id: 'phonics-match',
                  title: 'Sound Match',
                  description: 'Match pictures to beginning sounds',
                  category: 'reading',
                  grade: 'k',
                  difficulty: 'easy',
                  estimatedMinutes: 8,
                  icon: '🔊',
                  color: theme.colors.accent[500],
                  gradient: theme.gradients.accent,
                  content: { type: 'match', data: {}, instructions: 'Listen and match the sound to the picture' },
                  rewards: { stars: 4, coins: 20 },
                }}
                progress={{ 
                  id: 'p3', userId: 'u1', activityId: 'phonics-match', 
                  completed: true, score: 95, starsEarned: 4, timeSpent: 8, 
                  completedAt: new Date(), attempts: 1, bestScore: 95 
                }}
                onPress={() => router.push({ pathname: '/activity-detail/[id]', params: { id: 'phonics-match' } })}
              />
              <ActivityCard
                activity={{
                  id: 'shape-puzzle',
                  title: 'Shape Puzzles',
                  description: 'Fit shapes into the right spots',
                  category: 'logic',
                  grade: 'prek',
                  difficulty: 'medium',
                  estimatedMinutes: 6,
                  icon: '🧩',
                  color: theme.colors.purple[500],
                  gradient: theme.gradients.purple,
                  content: { type: 'puzzle', data: {}, instructions: 'Drag each shape to its matching outline' },
                  rewards: { stars: 3, coins: 15 },
                }}
                progress={{ 
                  id: 'p4', userId: 'u1', activityId: 'shape-puzzle', 
                  completed: false, score: 0, starsEarned: 0, timeSpent: 0, 
                  attempts: 0, bestScore: 0 
                }}
                onPress={() => router.push({ pathname: '/activity-detail/[id]', params: { id: 'shape-puzzle' } })}
              />
            </ScrollView>
          </View>

          {/* Daily Goal */}
          <View style={styles.section}>
            <DailyGoalCard user={user} />
          </View>

          {/* Achievements Preview */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Achievements</Text>
              <Text style={styles.sectionSubtitle}>Keep going to unlock more!</Text>
            </View>
            <AchievementsPreview />
          </View>

          {/* Bottom padding for tab bar */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
    </Animated.View>
  );
}

function DailyGoalCard({ user }: { user: UserProfile | null }) {
  const goalMinutes = user?.settings.dailyGoalMinutes || 15;
  const minutesToday = 7;
  const progress = Math.min(minutesToday / goalMinutes, 1);
  const starsToday = 12;

  return (
    <LinearGradient
      colors={theme.gradients.magical as unknown as readonly [string, string, ...string[]]}
      style={[styles.dailyGoalCard, globalStyles.cardGradient]}
    >
      <View style={styles.dailyGoalHeader}>
        <Text style={styles.dailyGoalTitle}>Today&apos;s Goal</Text>
        <View style={styles.dailyGoalBadge}>
          <Text style={styles.dailyGoalStars}>{starsToday} ⭐</Text>
        </View>
      </View>
      
      <View style={styles.dailyGoalProgress}>
        <View style={styles.dailyGoalProgressLabel}>
          <Text style={styles.dailyGoalProgressText}>
            {minutesToday} / {goalMinutes} minutes
          </Text>
          <Text style={styles.dailyGoalProgressPercent}>
            {Math.round(progress * 100)}%
          </Text>
        </View>
        <View style={styles.dailyGoalProgressTrack}>
          <Animated.View
            style={[
              styles.dailyGoalProgressFill,
              { width: `${progress * 100}%` },
            ]}
          />
        </View>
      </View>

      <View style={styles.dailyGoalRewards}>
        <Text style={styles.dailyGoalRewardText}>
          Complete your goal to earn a special badge!
        </Text>
      </View>
    </LinearGradient>
  );
}

function AchievementItem({ achievement }: { achievement: { id: string; title: string; icon: string; color: string; unlocked: boolean } }) {
  const { animatedStyle } = useFadeIn(400, 0);

  return (
    <Animated.View
      key={achievement.id}
      style={[
        styles.achievementCard,
        !achievement.unlocked && styles.achievementLocked,
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.achievementIcon,
          { backgroundColor: achievement.unlocked ? achievement.color + '20' : theme.colors.neutral[200] },
        ]}
      >
        <Text style={{ fontSize: 28 }}>{achievement.icon}</Text>
        {!achievement.unlocked && (
          <View style={styles.achievementLock}>
            <Text style={{ fontSize: 12 }}>🔒</Text>
          </View>
        )}
      </View>
      <Text style={[
        styles.achievementTitle,
        !achievement.unlocked && styles.achievementTitleLocked,
      ]}>
        {achievement.title}
      </Text>
    </Animated.View>
  );
}

function AchievementsPreview() {
  const achievements = [
    { id: 'first-steps', title: 'First Steps', icon: '👣', color: theme.colors.primary[500], unlocked: true },
    { id: 'abc-master', title: 'ABC Master', icon: '🔤', color: theme.colors.success[500], unlocked: true },
    { id: 'counting-star', title: 'Counting Star', icon: '⭐', color: theme.colors.secondary[500], unlocked: true },
    { id: 'puzzle-pro', title: 'Puzzle Pro', icon: '🧩', color: theme.colors.purple[500], unlocked: false },
    { id: 'reading-rookie', title: 'Reading Rookie', icon: '📖', color: theme.colors.accent[500], unlocked: false },
    { id: 'streak-7', title: 'Week Streak', icon: '🔥', color: theme.colors.warning, unlocked: false },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.achievementsList}
    >
      {achievements.map((achievement, index) => (
        <AchievementItem key={achievement.id} achievement={achievement} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
    borderBottomLeftRadius: theme.borderRadius.xxl,
    borderBottomRightRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    zIndex: 10,
  },
  headerGradient: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[5],
  },
  headerContent: {
    flex: 1,
  },
  content: {
    paddingTop: 260,
    paddingHorizontal: theme.spacing[5],
  },
  section: {
    marginBottom: theme.spacing[8],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: theme.spacing[4],
  },
  sectionTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
  },
  sectionSubtitle: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  activityList: {
    gap: theme.spacing[4],
    paddingRight: theme.spacing[5],
  },
  achievementsList: {
    gap: theme.spacing[3],
    paddingRight: theme.spacing[5],
  },
  achievementCard: {
    width: 90,
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...theme.shadows.md,
  },
  achievementLock: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  achievementTitle: {
    ...globalStyles.textCaption,
    textAlign: 'center',
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  achievementTitleLocked: {
    color: theme.colors.textMuted,
  },

  // Daily Goal Card
  dailyGoalCard: {
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[6],
    marginHorizontal: -theme.spacing[5],
    marginBottom: theme.spacing[4],
  },
  dailyGoalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  dailyGoalTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 22,
  },
  dailyGoalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[1],
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: theme.borderRadius.full,
  },
  dailyGoalStars: {
    ...globalStyles.textBody,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.bold,
  },
  dailyGoalProgress: {
    marginBottom: theme.spacing[4],
  },
  dailyGoalProgressLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing[2],
  },
  dailyGoalProgressText: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.9)',
  },
  dailyGoalProgressPercent: {
    ...globalStyles.textCaption,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.bold,
  },
  dailyGoalProgressTrack: {
    height: 10,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  dailyGoalProgressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.glow,
  },
  dailyGoalRewards: {
    paddingTop: theme.spacing[3],
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  dailyGoalRewardText: {
    ...globalStyles.textBody,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    fontWeight: theme.typography.fontWeights.medium,
  },
});