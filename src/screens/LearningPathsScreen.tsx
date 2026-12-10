// src/screens/LearningPathsScreen.tsx
import React from 'react';
import { router } from 'expo-router';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useFadeIn } from '@/hooks/useAnimations';
import { LearningPathCard } from '@/components/LearningPathCard';
import { Star } from '@/components/Star';
import { Cloud } from '@/components/Cloud';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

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

const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'reading-foundations',
    title: 'Reading Foundations',
    description: 'Master phonics, sight words, and early reading skills',
    grade: 'prek',
    activities: ['abc-trace', 'phonics-match', 'sight-words', 'letter-sounds'],
    completedCount: 2,
    totalCount: 12,
    color: theme.colors.primary[500],
    gradient: theme.gradients.primary,
  },
  {
    id: 'math-adventures',
    title: 'Math Adventures',
    description: 'Count, add, subtract, and explore shapes and patterns',
    grade: 'k',
    activities: ['count-1-10', 'shapes', 'patterns', 'simple-addition'],
    completedCount: 1,
    totalCount: 10,
    color: theme.colors.success[500],
    gradient: theme.gradients.success,
  },
  {
    id: 'science-explorers',
    title: 'Science Explorers',
    description: 'Discover animals, plants, weather, and the world around us',
    grade: 'grade1',
    activities: ['animals', 'plants', 'weather', 'seasons'],
    completedCount: 0,
    totalCount: 8,
    color: theme.colors.purple[500],
    gradient: theme.gradients.purple,
  },
  {
    id: 'creativity-corner',
    title: 'Creativity Corner',
    description: 'Draw, color, make music, and express yourself',
    grade: 'prek',
    activities: ['drawing', 'coloring', 'music', 'stories'],
    completedCount: 3,
    totalCount: 6,
    color: theme.colors.secondary[500],
    gradient: theme.gradients.secondary,
  },
  {
    id: 'logic-puzzles',
    title: 'Logic & Puzzles',
    description: 'Train your brain with patterns, sequences, and problems',
    grade: 'grade2',
    activities: ['patterns', 'sequences', 'memory', 'problems'],
    completedCount: 0,
    totalCount: 8,
    color: theme.colors.info,
    gradient: ['#06B6D4', '#22D3EE'],
  },
  {
    id: 'world-cultures',
    title: 'World Cultures',
    description: 'Explore countries, languages, and traditions worldwide',
    grade: 'grade3',
    activities: ['countries', 'languages', 'holidays', 'foods'],
    completedCount: 0,
    totalCount: 7,
    color: theme.colors.warning,
    gradient: ['#F59E0B', '#FBBF24'],
  },
];

export default function LearningPathsScreen() {
  const { state } = useApp();
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(20);

  const { start: startStagger } = useStaggeredAnimations(LEARNING_PATHS.length, 80, 400);

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    startStagger();
  }, [fadeAnim, slideAnim, startStagger]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <View style={styles.background}>
        <Cloud style={{ top: 40, left: -60, opacity: 0.4 }} size="large" speed={35000} />
        <Cloud style={{ top: 120, right: -80, opacity: 0.3 }} size="medium" speed={45000} />
        <Cloud style={{ top: 250, left: -40, opacity: 0.5 }} size="small" speed={40000} />
        <Cloud style={{ bottom: 100, right: -60, opacity: 0.3 }} size="medium" speed={50000} />
      </View>

      <Animated.View style={[styles.content, containerStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Learning Paths 🗺️</Text>
          <Text style={styles.subtitle}>Guided journeys tailored for your grade</Text>
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabs}>
          <FilterTab label="All" selected={true} />
          <FilterTab label="Reading" />
          <FilterTab label="Math" />
          <FilterTab label="Science" />
          <FilterTab label="More" />
        </View>

        {/* Learning Paths Grid */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.grid}
        >
          {LEARNING_PATHS.map((path, index) => (
            <PathItem key={path.id} path={path} index={index} />
          ))}
        </ScrollView>

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
      </Animated.View>
    </View>
  );
}

function PathItem({ path, index }: { path: { id: string; title: string; description: string; grade: string; activities: string[]; completedCount: number; totalCount: number; color: string; gradient: string[] }; index: number }) {
  const { animatedStyle } = useFadeIn(400, index * 80);

  return (
    <Animated.View
      key={path.id}
      style={[styles.pathWrapper, animatedStyle]}
    >
      <LearningPathCard
        path={path}
        onPress={() => router.push('/(tabs)/activities')}
      />
    </Animated.View>
  );
}

function FilterTab({ label, selected = false }: { label: string; selected?: boolean }) {
  return (
    <TouchableOpacity
      style={[
        styles.filterTab,
        selected && styles.filterTabSelected,
      ]}
    >
      <Text style={[
        styles.filterTabText,
        selected && styles.filterTabTextSelected,
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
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
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing[5],
    paddingTop: 20,
    paddingBottom: theme.spacing[8],
  },
  header: {
    marginBottom: theme.spacing[6],
  },
  title: {
    ...globalStyles.textHeadline,
    color: theme.colors.text,
    fontSize: 32,
  },
  subtitle: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing[1],
  },
  filterTabs: {
    flexDirection: 'row',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[5],
    paddingRight: theme.spacing[5],
  },
  filterTab: {
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.xs,
  },
  filterTabSelected: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
    ...theme.shadows.md,
  },
  filterTabText: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: 13,
  },
  filterTabTextSelected: {
    color: theme.colors.surface,
  },
  grid: {
    gap: theme.spacing[4],
    paddingBottom: theme.spacing[2],
  },
  pathWrapper: {
    width: '100%',
  },
});