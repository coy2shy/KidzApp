// src/screens/ActivitiesScreen.tsx
import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions, TextInput } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useFadeIn } from '@/hooks/useAnimations';
import { ActivityCard } from '@/components/ActivityCard';
import { Cloud } from '@/components/Cloud';
import { Activity } from '@/types';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const ALL_ACTIVITIES: Activity[] = [
  { id: 'abc-trace', title: 'Letter Tracing', description: 'Trace letters A-Z with fun animations', category: 'abc', grade: 'prek', difficulty: 'easy', estimatedMinutes: 5, icon: '✏️', color: theme.colors.primary[500],     gradient: theme.gradients.primary, content: { type: 'trace', data: {}, instructions: 'Trace each letter' }, rewards: { stars: 3, coins: 10 } },
  { id: 'abc-match', title: 'Letter Match', description: 'Match uppercase and lowercase letters', category: 'abc', grade: 'prek', difficulty: 'easy', estimatedMinutes: 6, icon: '🔤', color: theme.colors.primary[500],     gradient: theme.gradients.primary, content: { type: 'match', data: {}, instructions: 'Match the letters' }, rewards: { stars: 3, coins: 10 } },
  { id: 'phonics-sounds', title: 'Phonics Sounds', description: 'Learn letter sounds with audio', category: 'abc', grade: 'k', difficulty: 'easy', estimatedMinutes: 8, icon: '🔊', color: theme.colors.primary[500],     gradient: theme.gradients.primary, content: { type: 'match', data: {}, instructions: 'Listen and match' }, rewards: { stars: 4, coins: 15 } },
  { id: 'count-1-10', title: 'Count 1-10', description: 'Count objects and match numbers', category: 'math', grade: 'prek', difficulty: 'easy', estimatedMinutes: 7, icon: '🔢', color: theme.colors.success[500],     gradient: theme.gradients.success, content: { type: 'count', data: {}, instructions: 'Count and tap' }, rewards: { stars: 3, coins: 15 } },
  { id: 'count-11-20', title: 'Count 11-20', description: 'Continue counting to 20', category: 'math', grade: 'k', difficulty: 'medium', estimatedMinutes: 8, icon: '🔢', color: theme.colors.success[500],     gradient: theme.gradients.success, content: { type: 'count', data: {}, instructions: 'Count higher numbers' }, rewards: { stars: 4, coins: 20 } },
  { id: 'addition-basics', title: 'Basic Addition', description: 'Learn to add with visual aids', category: 'math', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 10, icon: '➕', color: theme.colors.success[500],     gradient: theme.gradients.success, content: { type: 'puzzle', data: {}, instructions: 'Solve addition' }, rewards: { stars: 4, coins: 25 } },
  { id: 'shapes-geometry', title: 'Shapes & Geometry', description: 'Identify and sort 2D and 3D shapes', category: 'math', grade: 'k', difficulty: 'easy', estimatedMinutes: 6, icon: '🔷', color: theme.colors.success[500],     gradient: theme.gradients.success, content: { type: 'match', data: {}, instructions: 'Match shapes' }, rewards: { stars: 3, coins: 15 } },
  { id: 'sight-words', title: 'Sight Words', description: 'Practice common reading words', category: 'reading', grade: 'k', difficulty: 'easy', estimatedMinutes: 8, icon: '📖', color: theme.colors.accent[500],     gradient: theme.gradients.accent, content: { type: 'read', data: {}, instructions: 'Read the words' }, rewards: { stars: 4, coins: 20 } },
  { id: 'phonics-blends', title: 'Phonics Blends', description: 'Blend sounds to read words', category: 'reading', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 10, icon: '🔤', color: theme.colors.accent[500],     gradient: theme.gradients.accent, content: { type: 'trace', data: {}, instructions: 'Blend and read' }, rewards: { stars: 5, coins: 30 } },
  { id: 'story-time', title: 'Story Time', description: 'Read along with interactive stories', category: 'reading', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 12, icon: '📚', color: theme.colors.accent[500],     gradient: theme.gradients.accent, content: { type: 'read', data: {}, instructions: 'Read the story' }, rewards: { stars: 5, coins: 35 } },
  { id: 'pattern-complete', title: 'Complete Patterns', description: 'Finish visual and number patterns', category: 'logic', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 8, icon: '🧩', color: theme.colors.purple[500],     gradient: theme.gradients.purple, content: { type: 'sequence', data: {}, instructions: 'Complete the pattern' }, rewards: { stars: 4, coins: 20 } },
  { id: 'memory-match', title: 'Memory Match', description: 'Flip cards to find matching pairs', category: 'logic', grade: 'prek', difficulty: 'easy', estimatedMinutes: 6, icon: '🧠', color: theme.colors.purple[500],     gradient: theme.gradients.purple, content: { type: 'memory', data: {}, instructions: 'Find the pairs' }, rewards: { stars: 3, coins: 15 } },
  { id: 'sequence-order', title: 'Sequence Order', description: 'Put events in the right order', category: 'logic', grade: 'grade2', difficulty: 'medium', estimatedMinutes: 9, icon: '📋', color: theme.colors.purple[500],     gradient: theme.gradients.purple, content: { type: 'sequence', data: {}, instructions: 'Order the events' }, rewards: { stars: 4, coins: 25 } },
  { id: 'drawing-fun', title: 'Drawing Fun', description: 'Create art with guided tutorials', category: 'creativity', grade: 'prek', difficulty: 'easy', estimatedMinutes: 10, icon: '🎨', color: theme.colors.secondary[500],     gradient: theme.gradients.secondary, content: { type: 'draw', data: {}, instructions: 'Draw and color' }, rewards: { stars: 3, coins: 15 } },
  { id: 'music-maker', title: 'Music Maker', description: 'Compose simple melodies', category: 'creativity', grade: 'k', difficulty: 'easy', estimatedMinutes: 8, icon: '🎵', color: theme.colors.secondary[500],     gradient: theme.gradients.secondary, content: { type: 'draw', data: {}, instructions: 'Make music' }, rewards: { stars: 4, coins: 20 } },
  { id: 'animals-world', title: 'World Animals', description: 'Learn about animals from around the world', category: 'world', grade: 'grade1', difficulty: 'easy', estimatedMinutes: 10, icon: '🦁', color: theme.colors.info, gradient: ['#06B6D4', '#22D3EE'], content: { type: 'read', data: {}, instructions: 'Explore animals' }, rewards: { stars: 4, coins: 25 } },
];

const CATEGORIES = [
  { id: 'all', label: 'All', icon: '🌈' },
  { id: 'abc', label: 'ABCs', icon: '🔤' },
  { id: 'math', label: 'Math', icon: '🔢' },
  { id: 'reading', label: 'Reading', icon: '📚' },
  { id: 'logic', label: 'Logic', icon: '🧩' },
  { id: 'creativity', label: 'Art', icon: '🎨' },
  { id: 'world', label: 'World', icon: '🌍' },
];

export default function ActivitiesScreen() {
  const { state } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(20);

  const filteredActivities = useMemo(() => 
    ALL_ACTIVITIES.filter(activity => {
      const matchesCategory = selectedCategory === 'all' || activity.category === selectedCategory;
      const matchesSearch = activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           activity.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    }), [selectedCategory, searchQuery]
  );

  const { start: startStagger } = useStaggeredAnimations(filteredActivities.length, 60, 300);

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    startStagger();
  }, [selectedCategory, searchQuery, fadeAnim, slideAnim, startStagger]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const userProgress: Record<string, any> = state.currentUser ? {} : {};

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
          <Text style={styles.title}>All Activities 🎮</Text>
          <Text style={styles.subtitle}>Discover fun learning games</Text>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search activities..."
            placeholderTextColor={theme.colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Category Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryTabs}
        >
          {CATEGORIES.map((cat, index) => (
            <CategoryTabItem
              key={cat.id}
              cat={cat}
              index={index}
              selectedCategory={selectedCategory}
              onSelect={setSelectedCategory}
            />
          ))}
        </ScrollView>

        {/* Results Count */}
        <View style={styles.resultsInfo}>
          <Text style={styles.resultsText}>
            {filteredActivities.length} {filteredActivities.length === 1 ? 'activity' : 'activities'} found
          </Text>
        </View>

        {/* Activities Grid */}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.grid}
        >
          {filteredActivities.map((activity, index) => (
            <ActivityListItem
              key={activity.id}
              activity={activity}
              index={index}
              progress={userProgress[activity.id]}
            />
          ))}
          
          {filteredActivities.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No activities found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your filters or search
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
      </Animated.View>
    </View>
  );
}

function CategoryTabItem({ cat, index, selectedCategory, onSelect }: { cat: { id: string; label: string; icon: string }; index: number; selectedCategory: string; onSelect: (id: string) => void }) {
  const { animatedStyle } = useFadeIn(300, index * 50);

  return (
    <Animated.View
      key={cat.id}
      style={[
        styles.categoryTab,
        selectedCategory === cat.id && styles.categoryTabSelected,
        animatedStyle,
      ]}
    >
      <TouchableOpacity
        onPress={() => onSelect(cat.id)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`${cat.label} category${selectedCategory === cat.id ? ', selected' : ''}`}
        accessibilityHint="Double tap to filter activities"
      >
        <Text style={[
          styles.categoryTabText,
          selectedCategory === cat.id && styles.categoryTabTextSelected,
        ]}>
          {cat.icon} {cat.label}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ActivityListItem({ activity, index, progress }: { activity: Activity; index: number; progress: any }) {
  const { animatedStyle } = useFadeIn(300, index * 50);

  return (
    <Animated.View
      key={activity.id}
      style={[styles.activityWrapper, animatedStyle]}
    >
      <ActivityCard
        activity={activity}
        progress={progress}
        onPress={() => router.push({ pathname: '/activity-detail/[id]', params: { id: activity.id } })}
        size="medium"
      />
    </Animated.View>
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
    marginBottom: theme.spacing[5],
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
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
    padding: theme.spacing[4],
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.sm,
    marginBottom: theme.spacing[5],
  },
  searchIcon: {
    fontSize: 20,
  },
  searchInput: {
    flex: 1,
    ...globalStyles.textBody,
    color: theme.colors.text,
    fontSize: 16,
  },
  categoryTabs: {
    gap: theme.spacing[2],
    paddingRight: theme.spacing[5],
    marginBottom: theme.spacing[4],
  },
  categoryTab: {
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...theme.shadows.xs,
  },
  categoryTabSelected: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.primary[500],
    ...theme.shadows.md,
  },
  categoryTabText: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: 13,
  },
  categoryTabTextSelected: {
    color: theme.colors.surface,
  },
  resultsInfo: {
    marginBottom: theme.spacing[3],
    paddingHorizontal: theme.spacing[1],
  },
  resultsText: {
    ...globalStyles.textCaption,
    color: theme.colors.textMuted,
  },
  grid: {
    gap: theme.spacing[4],
    paddingBottom: theme.spacing[2],
  },
  activityWrapper: {
    width: (SCREEN_WIDTH - theme.spacing[5] * 2 - theme.spacing[4]) / 2,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing[10],
    paddingHorizontal: theme.spacing[6],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing[4],
  },
  emptyTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    marginBottom: theme.spacing[2],
  },
  emptySubtitle: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});