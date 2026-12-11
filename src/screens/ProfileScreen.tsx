// src/screens/ProfileScreen.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Dimensions, Switch, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, withSpring, Easing, interpolate } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { useRouter } from 'expo-router';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useFadeIn } from '@/hooks/useAnimations';
import { Star } from '@/components/Star';
import { Cloud } from '@/components/Cloud';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  requirement: { type: string; value: number; category?: string };
}

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-steps', title: 'First Steps', description: 'Complete your first activity', icon: '👣', color: theme.colors.primary[500], requirement: { type: 'activities', value: 1 } },
  { id: 'abc-master', title: 'ABC Master', description: 'Complete all ABC activities', icon: '🔤', color: theme.colors.success[500], requirement: { type: 'category', value: 26, category: 'abc' } },
  { id: 'counting-star', title: 'Counting Star', description: 'Count to 100', icon: '⭐', color: theme.colors.secondary[500], requirement: { type: 'activities', value: 20, category: 'math' } },
  { id: 'puzzle-pro', title: 'Puzzle Pro', description: 'Complete 10 logic puzzles', icon: '🧩', color: theme.colors.purple[500], requirement: { type: 'category', value: 10, category: 'logic' } },
  { id: 'reading-rookie', title: 'Reading Rookie', description: 'Read 5 stories', icon: '📖', color: theme.colors.accent[500], requirement: { type: 'category', value: 5, category: 'reading' } },
  { id: 'streak-7', title: 'Week Streak', description: 'Learn 7 days in a row', icon: '🔥', color: theme.colors.warning, requirement: { type: 'streak', value: 7 } },
  { id: 'perfect-10', title: 'Perfect 10', description: 'Get 100% on 10 activities', icon: '💯', color: theme.colors.info, requirement: { type: 'perfect', value: 10 } },
  { id: 'explorer', title: 'Explorer', description: 'Try all 6 categories', icon: '🌍', color: theme.colors.purple[500], requirement: { type: 'category', value: 6 } },
];

export default function ProfileScreen() {
  const { state, updateCurrentUser } = useApp();
  const router = useRouter();
  const user = state.currentUser;
  const [showSettings, setShowSettings] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(20);
  const headerHeight = useSharedValue(300);
  const scrollY = useSharedValue(0);

  const { start: startStagger } = useStaggeredAnimations(ACHIEVEMENTS.length, 60, 300);

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    startStagger();
  }, [fadeAnim, slideAnim, startStagger]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const totalStars = 127;
  const currentStreak = 7;
  const totalMinutes = 420;
  const activitiesCompleted = 34;
  const badgesEarned = 5;

  const handleScroll = (event: { nativeEvent: { contentOffset: { y: number } } }) => {
    scrollY.value = event.nativeEvent.contentOffset.y;
    headerHeight.value = Math.max(180, 300 - scrollY.value);
  };

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <View style={styles.background}>
        <Cloud style={{ top: 40, left: -60, opacity: 0.4 }} size="large" speed={35000} />
        <Cloud style={{ top: 120, right: -80, opacity: 0.3 }} size="medium" speed={45000} />
        <Cloud style={{ top: 250, left: -40, opacity: 0.5 }} size="small" speed={40000} />
        <Cloud style={{ bottom: 100, right: -60, opacity: 0.3 }} size="medium" speed={50000} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
      >
        {/* Profile Header */}
        <Animated.View style={[styles.header, { height: headerHeight.value }]}>
          <LinearGradient
            colors={theme.gradients.rainbow as unknown as readonly [string, string, ...string[]]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.headerGradient}
          >
            <View style={styles.headerContent}>
              {/* Avatar */}
              <View style={styles.avatarWrapper}>
                <View style={styles.avatarRing}>
                  <Text style={styles.avatarText}>{user?.avatar || '🌟'}</Text>
                </View>
                <Star style={{ top: -10, right: -10 }} size={20} delay={0} />
                <Star style={{ bottom: 50, left: -10 }} size={16} delay={200} />
              </View>

              {/* Name */}
              <View style={styles.nameWrapper}>
                {editingName ? (
                  <TextInput
                    style={styles.nameInput}
                    value={nameInput}
                    onChangeText={setNameInput}
                    onBlur={() => {
                      if (nameInput.trim()) {
                        updateCurrentUser({ name: nameInput.trim() });
                      }
                      setEditingName(false);
                    }}
                    onSubmitEditing={() => {
                      if (nameInput.trim()) {
                        updateCurrentUser({ name: nameInput.trim() });
                      }
                      setEditingName(false);
                    }}
                    autoFocus
                    maxLength={20}
                    autoCapitalize="words"
                  />
                ) : (
                  <TouchableOpacity
                    onPress={() => { setNameInput(user?.name || ''); setEditingName(true); }}
                    style={styles.nameTouch}
                  >
                    <Text style={styles.nameText}>{user?.name || 'Explorer'}</Text>
                    <Text style={styles.editHint}>✏️ Tap to edit</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Grade Badge */}
              <View style={styles.gradeBadge}>
                <Text style={styles.gradeBadgeText}>
                  {getGradeLabel(user?.grade || 'prek')} Explorer
                </Text>
              </View>

              {/* Stats Row */}
              <View style={styles.statsRow}>
                <StatItem label="Stars" value={totalStars} icon="⭐" color={theme.colors.secondary[500]} />
                <StatItem label="Streak" value={currentStreak} icon="🔥" color={theme.colors.warning} suffix=" days" />
                <StatItem label="Minutes" value={totalMinutes} icon="⏱" color={theme.colors.primary[500]} />
                <StatItem label="Badges" value={badgesEarned} icon="🏆" color={theme.colors.purple[500]} />
              </View>
            </View>

            {/* Floating decorations */}
            <Star style={{ top: 20, right: 30 }} size={18} delay={100} />
            <Star style={{ top: 80, left: 20 }} size={14} delay={300} />
            <Star style={{ bottom: 40, right: 20 }} size={16} delay={500} />
            <Star style={{ bottom: 100, left: 30 }} size={12} delay={700} />
          </LinearGradient>
        </Animated.View>

        {/* Main Content */}
        <View style={styles.content}>
          {/* Progress Overview */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your Progress</Text>
            <View style={styles.progressCards}>
              <ProgressCard
                title="Activities Completed"
                value={activitiesCompleted}
                total={150}
                icon="🎮"
                color={theme.colors.primary[500]}
                gradient={theme.gradients.primary}
              />
              <ProgressCard
                title="Learning Time"
                value={`${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`}
                total="50h"
                icon="⏱"
                color={theme.colors.success[500]}
                gradient={theme.gradients.success}
              />
              <ProgressCard
                title="Categories Explored"
                value={4}
                total={6}
                icon="🌈"
                color={theme.colors.accent[500]}
                gradient={theme.gradients.accent}
              />
            </View>
          </View>

          {/* Achievements */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Achievements 🏆</Text>
              <Text style={styles.sectionSubtitle}>
                {badgesEarned} of {ACHIEVEMENTS.length} unlocked
              </Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.achievementsList}
            >
              {ACHIEVEMENTS.map((achievement, index) => (
                <ProfileAchievementItem key={achievement.id} achievement={achievement} index={index} />
              ))}
            </ScrollView>
          </View>

          {/* Settings */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Settings ⚙️</Text>
            <View style={styles.settingsCard}>
              <SettingRow
                title="Sound Effects"
                subtitle="Play sounds for correct/incorrect answers"
                icon="🔊"
                value={user?.settings.soundEnabled ?? true}
                onChange={(value) => updateCurrentUser({ settings: { ...user!.settings, soundEnabled: value } })}
              />
              <SettingRow
                title="Background Music"
                subtitle="Play ambient music during activities"
                icon="🎵"
                value={user?.settings.musicEnabled ?? true}
                onChange={(value) => updateCurrentUser({ settings: { ...user!.settings, musicEnabled: value } })}
              />
              <SettingRow
                title="Haptic Feedback"
                subtitle="Vibration feedback for interactions"
                icon="📳"
                value={user?.settings.hapticsEnabled ?? true}
                onChange={(value) => updateCurrentUser({ settings: { ...user!.settings, hapticsEnabled: value } })}
              />
              <SettingRow
                title="Daily Goal"
                subtitle={`${user?.settings.dailyGoalMinutes ?? 15} minutes per day`}
                icon="🎯"
                value={true}
                onChange={() => {}}
                showChevron
              />
              <TouchableOpacity onPress={() => router.push('/user-selection')} style={styles.settingRow}>
                <View style={styles.settingIcon}>
                  <Text style={{ fontSize: 22 }}>👤</Text>
                </View>
                <View style={styles.settingContent}>
                  <Text style={styles.settingTitle}>Switch Profile</Text>
                  <Text style={styles.settingSubtitle}>Change the active learning profile</Text>
                </View>
                <Text style={{ fontSize: 18, color: theme.colors.textMuted }}>→</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Parent Section */}
          <View style={styles.section}>
            <TouchableOpacity
              onPress={() => router.push('/parent-dashboard')}
              style={styles.parentCard}
            >
              <LinearGradient
                colors={theme.gradients.magical as unknown as readonly [string, string, ...string[]]}
                style={styles.parentCardGradient}
              >
                <View style={styles.parentCardContent}>
                  <View style={styles.parentIcon}>
                    <Text style={{ fontSize: 32 }}>👨‍👩‍👧‍👦</Text>
                  </View>
                  <View style={styles.parentInfo}>
                    <Text style={styles.parentTitle}>Parent Dashboard</Text>
                    <Text style={styles.parentSubtitle}>Track progress, manage profiles, and more</Text>
                  </View>
                  <View style={styles.parentArrow}>
                    <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.8)' }}>→</Text>
                  </View>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Bottom padding */}
          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
    </View>
  );
}

function ProfileAchievementItem({ achievement, index }: { achievement: { id: string; title: string; description: string; icon: string; color: string; requirement: { type: string; value: number; category?: string } }; index: number }) {
  const { animatedStyle } = useFadeIn(300, index * 60);

  return (
    <Animated.View
      key={achievement.id}
      style={[
        styles.achievementCard,
        !isUnlocked(achievement) && styles.achievementLocked,
        animatedStyle,
      ]}
    >
      <View style={[
        styles.achievementIcon,
        { backgroundColor: isUnlocked(achievement) ? achievement.color + '20' : theme.colors.neutral[200] },
      ]}>
        <Text style={{ fontSize: 32 }}>{achievement.icon}</Text>
        {!isUnlocked(achievement) && (
          <View style={styles.achievementLock}>
            <Text style={{ fontSize: 14 }}>🔒</Text>
          </View>
        )}
      </View>
      <Text style={[
        styles.achievementTitle,
        !isUnlocked(achievement) && styles.achievementTitleLocked,
      ]}>
        {achievement.title}
      </Text>
      <Text style={[
        styles.achievementDesc,
        !isUnlocked(achievement) && styles.achievementDescLocked,
      ]}>
        {isUnlocked(achievement) ? 'Unlocked!' : achievement.description}
      </Text>
    </Animated.View>
  );
}

function StatItem({ label, value, icon, color, suffix = '' }: { label: string; value: number; icon: string; color: string; suffix?: string }) {
  return (
    <View style={styles.statItem}>
      <View style={[
        styles.statIcon,
        { backgroundColor: color + '20' },
      ]}>
        <Text style={{ fontSize: 20, color }}>{icon}</Text>
      </View>
      <View style={styles.statContent}>
        <Text style={[
          styles.statValue,
          { color },
        ]}>
          {value}{suffix}
        </Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );
}

function ProgressCard({ title, value, total, icon, color, gradient }: { title: string; value: string | number; total: string | number; icon: string; color: string; gradient: string[] }) {
  return (
    <LinearGradient
      colors={gradient as unknown as readonly [string, string, ...string[]]}
      style={styles.progressCard}
    >
      <View style={styles.progressCardIcon}>
        <Text style={{ fontSize: 24 }}>{icon}</Text>
      </View>
      <View style={styles.progressCardContent}>
        <Text style={styles.progressCardTitle}>{title}</Text>
        <Text style={styles.progressCardValue}>
          <Text style={styles.progressCardValueMain}>{value}</Text>
          <Text style={styles.progressCardValueTotal}> / {total}</Text>
        </Text>
      </View>
    </LinearGradient>
  );
}

function SettingRow({ title, subtitle, icon, value, onChange, showChevron = false }: { title: string; subtitle: string; icon: string; value: boolean; onChange: (value: boolean) => void; showChevron?: boolean }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      {showChevron ? (
        <Text style={{ fontSize: 18, color: theme.colors.textMuted }}>→</Text>
      ) : (
        <Switch
          value={value}
          onValueChange={onChange}
          thumbColor={value ? theme.colors.primary[500] : theme.colors.border}
          trackColor={{ false: theme.colors.border, true: theme.colors.primary[200] }}
        />
      )}
    </View>
  );
}

function isUnlocked(achievement: Achievement) {
  return ['first-steps', 'abc-master', 'counting-star'].includes(achievement.id);
}

function getGradeLabel(grade: string) {
  const labels: Record<string, string> = {
    prek: 'Pre-K',
    k: 'Kindergarten',
    grade1: 'Grade 1',
    grade2: 'Grade 2',
    grade3: 'Grade 3',
    grade4: 'Grade 4',
    grade5: 'Grade 5',
  };
  return labels[grade] || grade;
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
  scrollContent: {},
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    borderBottomLeftRadius: theme.borderRadius.xxl,
    borderBottomRightRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    zIndex: 10,
  },
  headerGradient: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[5],
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: theme.spacing[3],
  },
  avatarRing: {
    width: 100,
    height: 100,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.4)',
    ...theme.shadows.lg,
  },
  avatarText: {
    fontSize: 56,
    includeFontPadding: false,
  },
  nameWrapper: {
    alignItems: 'center',
    marginBottom: theme.spacing[2],
  },
  nameTouch: {
    alignItems: 'center',
  },
  nameText: {
    ...globalStyles.textHeadline,
    color: theme.colors.surface,
    fontSize: 28,
    fontWeight: theme.typography.fontWeights.bold,
  },
  editHint: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  nameInput: {
    ...globalStyles.textHeadline,
    color: theme.colors.surface,
    fontSize: 28,
    fontWeight: theme.typography.fontWeights.bold,
    textAlign: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: theme.spacing[3],
    paddingVertical: theme.spacing[1],
    borderRadius: theme.borderRadius.lg,
    minWidth: 150,
  },
  gradeBadge: {
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[1],
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: theme.borderRadius.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    marginBottom: theme.spacing[4],
  },
  gradeBadgeText: {
    ...globalStyles.textBody,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingHorizontal: theme.spacing[2],
  },
  statItem: {
    alignItems: 'center',
    gap: theme.spacing[2],
  },
  statIcon: {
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
    fontWeight: theme.typography.fontWeights.bold,
  },
  statLabel: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
  },
  content: {
    paddingTop: 280,
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[8],
  },
  section: {
    marginBottom: theme.spacing[8],
  },
  sectionTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    marginBottom: theme.spacing[4],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: theme.spacing[4],
  },
  sectionSubtitle: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
  },
  progressCards: {
    gap: theme.spacing[3],
  },
  progressCard: {
    flex: 1,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
    ...theme.shadows.md,
  },
  progressCardIcon: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressCardContent: {
    flex: 1,
  },
  progressCardTitle: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12,
  },
  progressCardValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 2,
  },
  progressCardValueMain: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 20,
    fontWeight: theme.typography.fontWeights.bold,
  },
  progressCardValueTotal: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
  },
  achievementsList: {
    gap: theme.spacing[3],
    paddingRight: theme.spacing[5],
  },
  achievementCard: {
    width: 120,
    alignItems: 'center',
    gap: theme.spacing[2],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.md,
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: {
    position: 'relative',
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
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
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
    textAlign: 'center',
    fontSize: 12,
  },
  achievementTitleLocked: {
    color: theme.colors.textMuted,
  },
  achievementDesc: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    fontSize: 10,
    marginTop: 2,
  },
  achievementDescLocked: {
    color: theme.colors.textMuted,
  },
  settingsCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[4],
    ...theme.shadows.md,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing[3],
    gap: theme.spacing[3],
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    ...globalStyles.textBody,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  settingSubtitle: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  parentCard: {
    borderRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    ...theme.shadows['3d'],
  },
  parentCardGradient: {
    padding: theme.spacing[5],
    borderRadius: theme.borderRadius.xxl,
  },
  parentCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[4],
  },
  parentIcon: {
    width: 64,
    height: 64,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  parentInfo: {
    flex: 1,
  },
  parentTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 20,
  },
  parentSubtitle: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  parentArrow: {
    opacity: 0.8,
  },
});