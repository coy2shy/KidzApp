// src/screens/ParentDashboardScreen.tsx
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Switch, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { useRouter } from 'expo-router';
import { ParentGate } from '@/components/ParentGate';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useFadeIn } from '@/hooks/useAnimations';
import { Cloud } from '@/components/Cloud';
import { UserProfile } from '@/types';

export default function ParentDashboardScreen() {
  const { state, deleteUser, resetAllData } = useApp();
  const router = useRouter();
  const [unlocked, setUnlocked] = useState(false);
  const [selectedChild, setSelectedChild] = useState<UserProfile | null>(state.users[0] || null);
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('week');
  const [showAddChild, setShowAddChild] = useState(false);
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(20);

  const { start: startStagger } = useStaggeredAnimations(state.users.length, 80, 400);

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    startStagger();
  }, [fadeAnim, slideAnim, startStagger]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const children = state.users;

  const handleDeleteProfile = (user: UserProfile) => {
    Alert.alert(
      'Delete Profile',
      `Delete ${user.name}'s profile and all of their progress? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteUser(user.id);
            if (selectedChild?.id === user.id) {
              const remaining = state.users.filter(u => u.id !== user.id);
              setSelectedChild(remaining[0] || null);
            }
          },
        },
      ]
    );
  };

  const handleResetAllData = () => {
    Alert.alert(
      'Reset All Data',
      'This will delete ALL profiles and progress. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: async () => {
            await resetAllData();
            setSelectedChild(null);
          },
        },
      ]
    );
  };

  if (!unlocked) {
    return <ParentGate onUnlock={() => setUnlocked(true)} onCancel={() => router.back()} />;
  }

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
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Back"
            accessibilityHint="Double tap to go back"
          >
            <Text style={{ fontSize: 24 }}>←</Text>
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>Parent Dashboard 👨‍👩‍👧‍👦</Text>
          
          <TouchableOpacity
            onPress={() => setShowAddChild(true)}
            style={styles.addChildButton}
            accessibilityRole="button"
            accessibilityLabel="Add child profile"
            accessibilityHint="Double tap to add a new child profile"
          >
            <Text style={{ fontSize: 24 }}>+</Text>
          </TouchableOpacity>
        </View>

        {/* Child Selector */}
        <View style={styles.childSelector}>
          <Text style={styles.childSelectorLabel}>Viewing: </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.childSelectorList}
          >
            {children.map((child, index) => (
              <ChildSelectorItem
                key={child.id}
                child={child}
                index={index}
                selectedChild={selectedChild}
                onSelect={setSelectedChild}
              />
            ))}
            
            <TouchableOpacity
              onPress={() => setShowAddChild(true)}
              style={styles.addChildSelectorItem}
              accessibilityRole="button"
              accessibilityLabel="Add child profile"
              accessibilityHint="Double tap to add a new child profile"
            >
              <View style={styles.addChildSelectorAvatar}>
                <Text style={{ fontSize: 24 }}>+</Text>
              </View>
              <Text style={styles.addChildSelectorText}>Add</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Manage Profiles & Data (behind parent gate) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profiles &amp; Data</Text>
          <View style={styles.settingsCard}>
            {children.map((child) => (
              <View key={child.id} style={styles.profileRow}>
                <Text style={styles.profileRowName}>{child.avatar} {child.name}</Text>
                <TouchableOpacity
                  onPress={() => handleDeleteProfile(child)}
                  style={styles.deleteButton}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${child.name}'s profile`}
                  accessibilityHint="Double tap to delete this profile and all progress"
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            ))}
            {children.length === 0 && (
              <Text style={styles.profileRowName}>No profiles yet</Text>
            )}
          </View>
          <TouchableOpacity
            onPress={handleResetAllData}
            style={styles.resetButton}
            accessibilityRole="button"
            accessibilityLabel="Reset all data"
            accessibilityHint="Double tap to delete all profiles and progress. This cannot be undone"
          >
            <Text style={styles.resetButtonText}>Reset All Data</Text>
          </TouchableOpacity>
        </View>

        {/* Overview Stats */}
        {selectedChild && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{selectedChild.name}&apos;s Progress</Text>
              <View style={styles.timeRangeTabs}>
                {['week', 'month', 'year'].map((range) => (
                  <TouchableOpacity
                    key={range}
                    onPress={() => setTimeRange(range as any)}
                    style={[
                      styles.timeRangeTab,
                      timeRange === range && styles.timeRangeTabSelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityLabel={`${range.charAt(0).toUpperCase() + range.slice(1)} view${timeRange === range ? ', selected' : ''}`}
                    accessibilityHint="Double tap to change time range"
                  >
                    <Text style={[
                      styles.timeRangeTabText,
                      timeRange === range && styles.timeRangeTabTextSelected,
                    ]}>
                      {range.charAt(0).toUpperCase() + range.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.overviewGrid}>
              <OverviewCard
                title="Learning Time"
                value="4h 32m"
                change="+12% vs last week"
                icon="⏱"
                color={theme.colors.primary[500]}
                gradient={theme.gradients.primary}
                positive
              />
              <OverviewCard
                title="Activities Done"
                value="23"
                change="+5 activities"
                icon="🎮"
                color={theme.colors.success[500]}
                gradient={theme.gradients.success}
                positive
              />
              <OverviewCard
                title="Current Streak"
                value="7 days"
                change="Personal best!"
                icon="🔥"
                color={theme.colors.warning}
                gradient={['#F59E0B', '#FBBF24']}
                positive
              />
              <OverviewCard
                title="Stars Earned"
                value="87"
                change="+15 this week"
                icon="⭐"
                color={theme.colors.secondary[500]}
                gradient={theme.gradients.secondary}
                positive
              />
            </View>
          </View>
        )}

        {/* Subject Progress */}
        {selectedChild && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Subject Progress</Text>
            <View style={styles.subjectGrid}>
              {[
                { subject: 'Reading', icon: '📚', progress: 0.68, activitiesDone: 17, totalActivities: 25, color: theme.colors.accent[500], gradient: theme.gradients.accent },
                { subject: 'Math', icon: '🔢', progress: 0.45, activitiesDone: 11, totalActivities: 24, color: theme.colors.success[500], gradient: theme.gradients.success },
                { subject: 'ABCs', icon: '🔤', progress: 0.92, activitiesDone: 24, totalActivities: 26, color: theme.colors.primary[500], gradient: theme.gradients.primary },
                { subject: 'Logic', icon: '🧩', progress: 0.33, activitiesDone: 4, totalActivities: 12, color: theme.colors.purple[500], gradient: theme.gradients.purple },
                { subject: 'Creativity', icon: '🎨', progress: 0.50, activitiesDone: 5, totalActivities: 10, color: theme.colors.secondary[500], gradient: theme.gradients.secondary },
                { subject: 'World', icon: '🌍', progress: 0.14, activitiesDone: 1, totalActivities: 7, color: theme.colors.info, gradient: ['#06B6D4', '#22D3EE'] },
              ].map((subj, index) => (
                <SubjectItem
                  key={subj.subject}
                  subj={subj}
                  index={index}
                />
              ))}
            </View>
          </View>
        )}

        {/* Weekly Activity Chart */}
        {selectedChild && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Weekly Activity</Text>
            <View style={styles.chartCard}>
              <WeeklyActivityChart />
            </View>
          </View>
        )}

        {/* Recent Achievements */}
        {selectedChild && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Achievements</Text>
              <TouchableOpacity style={styles.viewAllButton}>
                <Text style={styles.viewAllText}>View All →</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.achievementsList}
            >
              {[
                { title: 'ABC Master', icon: '🔤', date: '2 days ago', color: theme.colors.success[500] },
                { title: 'Week Streak', icon: '🔥', date: 'Yesterday', color: theme.colors.warning },
                { title: 'Puzzle Pro', icon: '🧩', date: '3 days ago', color: theme.colors.purple[500] },
                { title: 'Reading Rookie', icon: '📖', date: '5 days ago', color: theme.colors.accent[500] },
              ].map((achievement, index) => (
                <ParentDashboardAchievementItem
                  key={achievement.title}
                  achievement={achievement}
                  index={index}
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          <View style={styles.settingsCard}>
            <SettingRow
              title="Email Notifications"
              subtitle="Receive weekly progress reports"
              icon="📧"
              value={true}
              onChange={(v) => {}}
            />
            <SettingRow
              title="Push Notifications"
              subtitle="Reminders for daily learning goals"
              icon="🔔"
              value={false}
              onChange={(v) => {}}
            />
            <SettingRow
              title="Data Sync"
              subtitle="Sync progress across devices"
              icon="☁️"
              value={true}
              onChange={(v) => {}}
            />
            <SettingRow
              title="Privacy Mode"
              subtitle="No data collection or analytics"
              icon="🔒"
              value={true}
              onChange={(v) => {}}
            />
          </View>
        </View>

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
      </Animated.View>

      {/* Add Child Modal */}
      {showAddChild && (
        <AddChildModal
          onClose={() => setShowAddChild(false)}
          onAdd={(child) => {}}
        />
      )}
    </View>
  );
}

function ChildSelectorItem({ child, index, selectedChild, onSelect }: { child: any; index: number; selectedChild: any; onSelect: (child: any) => void }) {
  const { animatedStyle } = useFadeIn(300, index * 60);

  return (
    <Animated.View
      key={child.id}
      style={[styles.childSelectorItem, animatedStyle]}
    >
      <TouchableOpacity
        onPress={() => onSelect(child)}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityLabel={`${child.name}${selectedChild?.id === child.id ? ', selected' : ''}`}
        accessibilityHint="Double tap to select this child"
      >
        <View style={[
          styles.childSelectorAvatar,
          selectedChild?.id === child.id && styles.childSelectorAvatarSelected,
        ]}>
          <Text style={{ fontSize: 28 }}>{child.avatar}</Text>
        </View>
        <Text style={[
          styles.childSelectorName,
          selectedChild?.id === child.id && styles.childSelectorNameSelected,
        ]}>
          {child.name}
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ParentDashboardAchievementItem({ achievement, index }: { achievement: { title: string; icon: string; date: string; color: string }; index: number }) {
  const { animatedStyle } = useFadeIn(300, index * 80);

  return (
    <Animated.View
      key={achievement.title}
      style={[styles.achievementCard, animatedStyle]}
    >
      <View style={[
        styles.achievementIcon,
        { backgroundColor: achievement.color + '20' },
      ]}>
        <Text style={{ fontSize: 28 }}>{achievement.icon}</Text>
      </View>
      <Text style={styles.achievementTitle}>{achievement.title}</Text>
      <Text style={styles.achievementDate}>{achievement.date}</Text>
    </Animated.View>
  );
}

function SubjectItem({ subj, index }: { subj: { subject: string; icon: string; progress: number; activitiesDone: number; totalActivities: number; color: string; gradient: string[] }; index: number }) {
  const { animatedStyle } = useFadeIn(400, index * 100);

  return (
    <Animated.View
      key={subj.subject}
      style={[styles.subjectCard, animatedStyle]}
    >
      <SubjectProgressCard
        subject={subj.subject}
        icon={subj.icon}
        progress={subj.progress}
        activitiesDone={subj.activitiesDone}
        totalActivities={subj.totalActivities}
        color={subj.color}
        gradient={subj.gradient}
      />
    </Animated.View>
  );
}

function OverviewCard({ title, value, change, icon, color, gradient, positive }: { title: string; value: string; change: string; icon: string; color: string; gradient: string[]; positive: boolean }) {
  return (
    <LinearGradient
      colors={gradient as unknown as readonly [string, string, ...string[]]}
      style={styles.overviewCard}
    >
      <View style={styles.overviewCardIcon}>
        <Text style={{ fontSize: 24 }}>{icon}</Text>
      </View>
      <View style={styles.overviewCardContent}>
        <Text style={styles.overviewCardTitle}>{title}</Text>
        <Text style={styles.overviewCardValue}>{value}</Text>
        <Text style={[
          styles.overviewCardChange,
          positive && styles.overviewCardChangePositive,
        ]}>
          {change}
        </Text>
      </View>
    </LinearGradient>
  );
}

function SubjectProgressCard({ subject, icon, progress, activitiesDone, totalActivities, color, gradient }: { subject: string; icon: string; progress: number; activitiesDone: number; totalActivities: number; color: string; gradient: string[] }) {
  return (
    <LinearGradient
      colors={gradient as unknown as readonly [string, string, ...string[]]}
      style={styles.subjectCard}
    >
      <View style={styles.subjectCardHeader}>
        <View style={[
          styles.subjectIcon,
          { backgroundColor: 'rgba(255,255,255,0.25)' },
        ]}>
          <Text style={{ fontSize: 24 }}>{icon}</Text>
        </View>
        <Text style={styles.subjectTitle}>{subject}</Text>
      </View>
      
      <View style={styles.subjectProgress}>
        <View style={styles.subjectProgressTrack}>
          <Animated.View
            style={[
              styles.subjectProgressFill,
              { width: `${progress * 100}%` },
            ]}
          />
        </View>
        <Text style={styles.subjectProgressPercent}>
          {Math.round(progress * 100)}%
        </Text>
      </View>
      
      <Text style={styles.subjectDetail}>
        {activitiesDone} of {totalActivities} activities
      </Text>
    </LinearGradient>
  );
}

function WeeklyActivityChart() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const data = [45, 32, 58, 41, 67, 72, 38];
  const maxValue = Math.max(...data);
  
  return (
    <View style={styles.chartContainer}>
      <View style={styles.chartBars}>
        {data.map((value, index) => (
          <View key={index} style={styles.chartBarWrapper}>
            <Animated.View
              style={[
                styles.chartBar,
                { height: `${(value / maxValue) * 100}%` },
                { backgroundColor: theme.colors.primary[500] },
              ]}
              entering={undefined}
            />
            <Text style={styles.chartBarLabel}>{days[index]}</Text>
            <Text style={styles.chartBarValue}>{value}m</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function SettingRow({ title, subtitle, icon, value, onChange }: { title: string; subtitle: string; icon: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>
        <Text style={{ fontSize: 22 }}>{icon}</Text>
      </View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        thumbColor={value ? theme.colors.primary[500] : theme.colors.border}
        trackColor={{ false: theme.colors.border, true: theme.colors.primary[200] }}
      />
    </View>
  );
}

function AddChildModal({ onClose, onAdd }: { onClose: () => void; onAdd: (child: any) => void }) {
  return (
    <View style={styles.modalOverlay}>
      <Animated.View style={styles.modalContent} entering={undefined}>
        <LinearGradient
          colors={theme.gradients.rainbow as unknown as readonly [string, string, ...string[]]}
          style={styles.modalGradient}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add New Child</Text>
            <TouchableOpacity onPress={onClose} style={styles.modalClose}>
              <Text style={{ fontSize: 24 }}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalBody}>
            <Text style={styles.modalText}>Create a profile for another child in your family.</Text>
            <TouchableOpacity
              onPress={() => { onClose(); onAdd({}); }}
              style={styles.modalButton}
            >
              <LinearGradient
                colors={theme.gradients.primary as unknown as readonly [string, string, ...string[]]}
                style={styles.modalButtonGradient}
              >
                <Text style={styles.modalButtonText}>Create Profile</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[2],
    paddingTop: 40,
    paddingBottom: theme.spacing[4],
    marginBottom: theme.spacing[4],
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  headerTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 22,
    flex: 1,
    textAlign: 'center',
  },
  addChildButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  childSelector: {
    marginBottom: theme.spacing[6],
  },
  childSelectorLabel: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing[2],
  },
  childSelectorList: {
    gap: theme.spacing[3],
    paddingRight: theme.spacing[5],
  },
  childSelectorItem: {
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[2],
  },
  childSelectorItemSelected: {
  },
  childSelectorAvatar: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  childSelectorAvatarSelected: {
    borderColor: theme.colors.primary[500],
    borderWidth: 3,
    backgroundColor: theme.colors.primary[50],
    ...theme.shadows.lg,
  },
  childSelectorName: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: 12,
  },
  childSelectorNameSelected: {
    color: theme.colors.primary[500],
  },
  addChildSelectorItem: {
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[2],
  },
  addChildSelectorAvatar: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.primary[300],
  },
  addChildSelectorText: {
    ...globalStyles.textCaption,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeights.bold,
    fontSize: 12,
  },
  section: {
    marginBottom: theme.spacing[8],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  sectionTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
  },
  timeRangeTabs: {
    flexDirection: 'row',
    gap: theme.spacing[1],
    backgroundColor: theme.colors.surface,
    padding: theme.spacing[1],
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.xs,
  },
  timeRangeTab: {
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    borderRadius: theme.borderRadius.full,
  },
  timeRangeTabSelected: {
    backgroundColor: theme.colors.primary[500],
    ...theme.shadows.sm,
  },
  timeRangeTabText: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: 11,
  },
  timeRangeTabTextSelected: {
    color: theme.colors.surface,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[3],
    justifyContent: 'space-between',
  },
  overviewCard: {
    width: '48%',
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
    ...theme.shadows.md,
  },
  overviewCardIcon: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overviewCardContent: {
    flex: 1,
  },
  overviewCardTitle: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
  },
  overviewCardValue: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 18,
    fontWeight: theme.typography.fontWeights.bold,
    marginTop: 2,
  },
  overviewCardChange: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    marginTop: 2,
  },
  overviewCardChangePositive: {
    color: theme.colors.surface,
  },
  subjectGrid: {
    gap: theme.spacing[3],
  },
  subjectCard: {
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[4],
    ...theme.shadows.md,
  },
  subjectCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
    marginBottom: theme.spacing[3],
  },
  subjectIcon: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subjectTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 18,
  },
  subjectProgress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[3],
    marginBottom: theme.spacing[2],
  },
  subjectProgressTrack: {
    flex: 1,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  subjectProgressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.glow,
  },
  subjectProgressPercent: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 16,
    fontWeight: theme.typography.fontWeights.bold,
    minWidth: 45,
  },
  subjectDetail: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
  },
  chartCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing[4],
    ...theme.shadows.md,
  },
  chartContainer: {
    paddingVertical: theme.spacing[2],
  },
  chartBars: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    height: 150,
    paddingHorizontal: theme.spacing[2],
  },
  chartBarWrapper: {
    alignItems: 'center',
    gap: theme.spacing[1],
    flex: 1,
  },
  chartBar: {
    width: '100%',
    borderRadius: theme.borderRadius.sm,
    minHeight: 4,
  },
  chartBarLabel: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    fontSize: 10,
  },
  chartBarValue: {
    ...globalStyles.textCaption,
    color: theme.colors.textMuted,
    fontSize: 9,
  },
  achievementsList: {
    gap: theme.spacing[3],
    paddingRight: theme.spacing[5],
  },
  achievementCard: {
    width: 110,
    alignItems: 'center',
    gap: theme.spacing[2],
    padding: theme.spacing[3],
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.md,
  },
  achievementIcon: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  achievementTitle: {
    ...globalStyles.textCaption,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
    textAlign: 'center',
    fontSize: 11,
  },
  achievementDate: {
    ...globalStyles.textCaption,
    color: theme.colors.textMuted,
    fontSize: 9,
    textAlign: 'center',
  },
  viewAllButton: {
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
  },
  viewAllText: {
    ...globalStyles.textCaption,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeights.semibold,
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
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[5],
    zIndex: 1000,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: theme.borderRadius.xxl,
    overflow: 'hidden',
    ...theme.shadows['3d-strong'],
  },
  modalGradient: {
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[6],
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  modalTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.surface,
    fontSize: 22,
  },
  modalClose: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    alignItems: 'center',
    gap: theme.spacing[4],
  },
  modalText: {
    ...globalStyles.textBody,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginBottom: theme.spacing[2],
  },
  modalButton: {
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    width: '100%',
    ...theme.shadows.md,
  },
  modalButtonGradient: {
    paddingVertical: theme.spacing[4],
    alignItems: 'center',
  },
  modalButtonText: {
    ...globalStyles.textButton,
    fontSize: 17,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing[3],
  },
  profileRowName: {
    ...globalStyles.textBody,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
    flex: 1,
  },
  deleteButton: {
    backgroundColor: theme.colors.error,
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
  },
  deleteButtonText: {
    ...globalStyles.textButton,
    color: theme.colors.surface,
    fontSize: 14,
  },
  resetButton: {
    marginTop: theme.spacing[3],
    borderRadius: theme.borderRadius.full,
    borderWidth: 2,
    borderColor: theme.colors.error,
    paddingVertical: theme.spacing[3],
    alignItems: 'center',
  },
  resetButtonText: {
    ...globalStyles.textButton,
    color: theme.colors.error,
    fontSize: 15,
  },
});