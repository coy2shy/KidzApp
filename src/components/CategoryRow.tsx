// src/components/CategoryRow.tsx
import React from 'react';
import { router } from 'expo-router';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing, interpolate } from 'react-native-reanimated';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { Star } from './Star';

interface Category {
  id: string;
  title: string;
  icon: string;
  color: string;
  gradient: string[];
  count: number;
}

interface CategoryRowProps {
  title: string;
  subtitle: string;
  categories: Category[];
}

function CategoryCardItem({ category, index }: { category: Category; index: number }) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(30);

  React.useEffect(() => {
    opacity.value = withDelay(index * 80, withTiming(1, { duration: 400, easing: Easing.out(Easing.cubic) }));
    translateY.value = withDelay(index * 80, withTiming(0, { duration: 500, easing: Easing.out(Easing.back(1.2)) }));
  }, [index, opacity, translateY]);

  const cardStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      key={category.id}
      style={[styles.card, cardStyle]}
    >
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => router.push('/(tabs)/activities')}
        style={styles.cardTouch}
      >
        <LinearGradient
          colors={category.gradient as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradient}
        >
          <View style={styles.cardContent}>
            <View style={styles.iconWrapper}>
              <View style={[
                styles.iconBg,
                { backgroundColor: 'rgba(255,255,255,0.25)' },
              ]}>
                <Text style={{ fontSize: 32 }}>{category.icon}</Text>
              </View>
              <Star style={{ top: -6, right: -6 }} size={16} delay={index * 100} />
              <Star style={{ bottom: 60, left: -6 }} size={12} delay={index * 100 + 200} />
            </View>
            <View style={styles.textContent}>
              <Text style={styles.cardTitle}>{category.title}</Text>
              <View style={styles.countRow}>
                <Text style={styles.countText}>{category.count} activities</Text>
              </View>
            </View>
            <View style={styles.arrowWrapper}>
              <View style={styles.arrowBg}>
                <Text style={{ fontSize: 18, color: 'rgba(255,255,255,0.8)' }}>→</Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

export function CategoryRow({ title, subtitle, categories }: CategoryRowProps) {
  const containerAnim = useSharedValue(0);

  React.useEffect(() => {
    containerAnim.value = withDelay(200, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
  }, [containerAnim]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerAnim.value,
    transform: [{ translateY: interpolate(containerAnim.value, [0, 1], [20, 0]) }],
  }));

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.header, containerStyle]}>
        <View>
          <Text style={styles.sectionTitle}>{title}</Text>
          <Text style={styles.sectionSubtitle}>{subtitle}</Text>
        </View>
      </Animated.View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {categories.map((category, index) => (
          <CategoryCardItem key={category.id} category={category} index={index} />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: theme.spacing[6],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: theme.spacing[4],
    paddingHorizontal: theme.spacing[1],
  },
  sectionTitle: {
    ...globalStyles.textTitle,
    fontSize: 22,
    fontWeight: theme.typography.fontWeights.extrabold,
  },
  sectionSubtitle: {
    ...globalStyles.textBody,
    color: theme.colors.textMuted,
    marginTop: theme.spacing[1],
  },
  list: {
    paddingHorizontal: theme.spacing[1],
    gap: theme.spacing[3],
  },
  card: {
    width: 160,
    height: 160,
    borderRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    shadowColor: theme.colors.shadowStrong,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 12,
  },
  cardTouch: {
    flex: 1,
  },
  gradient: {
    flex: 1,
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[4],
  },
  cardContent: {
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'flex-start',
  },
  iconBg: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContent: {
    marginTop: theme.spacing[2],
  },
  cardTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 16,
    marginBottom: theme.spacing[1],
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countText: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
  },
  arrowWrapper: {
    alignItems: 'flex-end',
    marginTop: theme.spacing[2],
  },
  arrowBg: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});