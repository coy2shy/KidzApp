// src/screens/UserSelectionScreen.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withDelay, Easing, interpolate } from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useFadeIn, useSlideUp } from '@/hooks/useAnimations';
import { Star } from '@/components/Star';
import { Cloud } from '@/components/Cloud';
import { UserProfile } from '@/types';
import { generateId } from '@/utils/id';

// Grade type matching UserProfile
type GradeLevel = 'prek' | 'k' | 'grade1' | 'grade2' | 'grade3' | 'grade4' | 'grade5';

export default function UserSelectionScreen({ navigation }: { navigation: any }) {
  const { state, addNewUser, selectUser, completeOnboarding } = useApp();
  const [isSaving, setIsSaving] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserGrade, setNewUserGrade] = useState<GradeLevel>('prek');
  const [newUserAvatar, setNewUserAvatar] = useState('👦');
  const [showAddProfile, setShowAddProfile] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(30);
  const bgFloatAnim = useSharedValue(0);
  const { start: startStagger } = useStaggeredAnimations(state.users.length + 1, 80, 400);

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 600, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 700, easing: Easing.out(Easing.cubic) }));
    bgFloatAnim.value = withTiming(1, { duration: 4000, easing: Easing.linear });
    startStagger();
  }, []);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const bgStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(bgFloatAnim.value, [0, 1], [0, -20]) }],
  }));

  const avatars = ['👦', '👧', '🧒', '👨‍🦱', '👩‍🦰', '🧑‍🦳', '🦸‍♂️', '🦸‍♀️', '🧙‍♂️', '🧙‍♀️', '🧚‍♂️', '🧚‍♀️', '🤖', '👽', '🦄', '🐱', '🐶', '🐼', '🦁', '🐯'];
  const grades: GradeLevel[] = ['prek', 'k', 'grade1', 'grade2', 'grade3', 'grade4', 'grade5'];

  const handleStartLearning = (user: UserProfile) => {
    selectUser(user);
    completeOnboarding();
    navigation.reset({ index: 0, routes: [{ name: '(tabs)' }] });
  };

  const handleAddProfile = async (name = newUserName, grade = newUserGrade, avatar = newUserAvatar) => {
    if (name.trim() && !isSaving) {
      setIsSaving(true);
      const now = new Date();
      const newUser: UserProfile = {
        id: generateId(),
        name: name.trim(),
        grade,
        avatar,
        age: 5,
        createdAt: now,
        lastActiveAt: now,
        settings: {
          soundEnabled: true,
          musicEnabled: true,
          hapticsEnabled: true,
          language: 'en',
          difficulty: 'easy',
          dailyGoalMinutes: 15,
        },
        stats: {
          totalStars: 0,
          streak: 0,
          totalTime: 0,
          activitiesCompleted: 0,
          lastActive: Date.now(),
        },
      };
      try {
        await addNewUser(newUser);
      } catch (error) {
        console.error('Failed to create profile:', error);
      }
      setNewUserName('');
      setShowAddProfile(false);
      // Navigation handled by redirect logic in _layout.tsx
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <Animated.View style={[styles.background, bgStyle]}>
        <Cloud style={{ top: 40, left: -60, opacity: 0.5 }} size="large" speed={30000} />
        <Cloud style={{ top: 120, right: -80, opacity: 0.4 }} size="medium" speed={40000} />
        <Cloud style={{ top: 250, left: -40, opacity: 0.6 }} size="small" speed={35000} />
        <Cloud style={{ bottom: 100, right: -60, opacity: 0.4 }} size="medium" speed={45000} />
        <Star style={{ top: 80, left: 50, size: 20, delay: 0 }} />
        <Star style={{ top: 200, right: 60, size: 16, delay: 500 }} />
        <Star style={{ top: 350, left: 30, size: 24, delay: 1000 }} />
        <Star style={{ bottom: 150, right: 40, size: 18, delay: 1500 }} />
      </Animated.View>

      <Animated.View style={[styles.content, containerStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Who&apos;s Learning Today? 🌟</Text>
          <Text style={styles.headerSubtitle}>Choose your adventure buddy!</Text>
        </View>

        {/* Existing Users */}
        {state.users.length > 0 && (
          <View style={styles.existingUsersSection}>
            <Text style={styles.sectionTitle}>Your Profiles</Text>
            <View style={styles.userGrid}>
              {state.users.map((user, index) => (
                <UserCardItem
                  key={user.id}
                  user={user}
                  index={index}
                  onStartLearning={handleStartLearning}
                  onEdit={setEditingUser}
                />
              ))}
              
              {/* Add New Profile Card */}
              <AddUserCardItem
                userCount={state.users.length}
                onAdd={() => { setShowAddProfile(true); setEditingUser(null); }}
              />
            </View>
          </View>
        )}

        {/* Empty State */}
        {state.users.length === 0 && (
          <EmptyStateItem onAddProfile={() => setShowAddProfile(true)} />
        )}

        {/* Bottom decoration */}
        <View style={styles.bottomDecoration}>
          <Text style={{ fontSize: 24 }}>✨ 🌈 ✨</Text>
        </View>
      </Animated.View>

      {/* Add/Edit Profile Modal */}
      {(showAddProfile || editingUser) && (
        <ProfileModal
          visible={true}
          isSaving={isSaving}
          onClose={() => { setShowAddProfile(false); setEditingUser(null); setNewUserName(''); }}
          onSave={handleAddProfile}
          initialData={editingUser}
          avatars={avatars}
          grades={grades}
          newUserName={newUserName}
          setNewUserName={setNewUserName}
          newUserGrade={newUserGrade}
          setNewUserGrade={setNewUserGrade}
          newUserAvatar={newUserAvatar}
          setNewUserAvatar={setNewUserAvatar}
        />
      )}
    </View>
  );
}

function UserCardItem({ user, index, onStartLearning, onEdit }: { user: UserProfile; index: number; onStartLearning: (user: UserProfile) => void; onEdit: (user: UserProfile) => void }) {
  const { animatedStyle } = useFadeIn(400, index * 60);

  return (
    <Animated.View
      key={user.id}
      style={[styles.userCard, animatedStyle]}
    >
      <TouchableOpacity
        onPress={() => onStartLearning(user)}
        activeOpacity={0.9}
        style={styles.userCardTouch}
        accessibilityRole="button"
        accessibilityLabel={`${user.name}, ${user.grade.toUpperCase()}, ${user.stats.totalStars} stars, ${user.stats.streak} day streak`}
        accessibilityHint="Double tap to start learning"
      >
        <View style={styles.userAvatarContainer}>
          <Text style={styles.userAvatar}>{user.avatar}</Text>
          <View style={styles.userAvatarGlow} />
        </View>
        <Text style={styles.userName}>{user.name}</Text>
        <View style={styles.userGradeBadge}>
          <Text style={styles.userGradeText}>
            Grade: {user.grade.toUpperCase()}
          </Text>
        </View>
        <View style={styles.userStats}>
          <View style={styles.userStat}>
            <Text style={styles.userStatValue}>⭐ {user.stats.totalStars}</Text>
            <Text style={styles.userStatLabel}>Stars</Text>
          </View>
          <View style={styles.userStat}>
            <Text style={styles.userStatValue}>🔥 {user.stats.streak}</Text>
            <Text style={styles.userStatLabel}>Streak</Text>
          </View>
        </View>
      </TouchableOpacity>
      
      <TouchableOpacity
        onPress={() => onEdit(user)}
        style={styles.userCardEdit}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Edit ${user.name}'s profile`}
        accessibilityHint="Double tap to edit this profile"
      >
        <Text style={{ fontSize: 20 }}>✏️</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function AddUserCardItem({ userCount, onAdd }: { userCount: number; onAdd: () => void }) {
  const { animatedStyle } = useFadeIn(400, userCount * 60);

  return (
    <Animated.View
      style={[styles.userCard, styles.addUserCard, animatedStyle]}
    >
      <TouchableOpacity
        onPress={onAdd}
        activeOpacity={0.9}
        style={styles.addUserCardTouch}
        accessibilityRole="button"
        accessibilityLabel="Add new profile"
        accessibilityHint="Double tap to create a new learning profile"
      >
        <View style={styles.addUserIcon}>
          <Text style={{ fontSize: 36 }}>+</Text>
        </View>
        <Text style={styles.addUserText}>Add New Profile</Text>
        <Text style={styles.addUserSubtitle}>Create a learning journey</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

function EmptyStateItem({ onAddProfile }: { onAddProfile: () => void }) {
  const { animatedStyle } = useFadeIn(400, 0);

  return (
    <Animated.View style={[styles.emptyState, animatedStyle]}>
      <View style={styles.emptyStateIcon}>
        <Text style={{ fontSize: 64 }}>🚀</Text>
      </View>
      <Text style={styles.emptyStateTitle}>No Profiles Yet!</Text>
      <Text style={styles.emptyStateText}>
        Let&apos;s create your first learning profile and start the adventure!
      </Text>
      <TouchableOpacity
        onPress={onAddProfile}
        style={styles.emptyStateButton}
        accessibilityRole="button"
        accessibilityLabel="Create profile"
        accessibilityHint="Double tap to create your first learning profile"
      >
        <LinearGradient
          colors={theme.gradients.primary as unknown as readonly [string, string, ...string[]]}
          style={styles.emptyStateButtonGradient}
        >
          <Text style={styles.emptyStateButtonText}>Create Profile</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

function ProfileModal({
  visible,
  isSaving = false,
  onClose,
  onSave,
  initialData,
  avatars,
  grades,
  newUserName,
  setNewUserName,
  newUserGrade,
  setNewUserGrade,
  newUserAvatar,
  setNewUserAvatar,
}: any) {
  const [name, setName] = useState(initialData?.name || newUserName);
  const [grade, setGrade] = useState(initialData?.grade || newUserGrade);
  const [avatar, setAvatar] = useState(initialData?.avatar || newUserAvatar);
  const [focused, setFocused] = useState(false);

  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(50);
  const { animatedStyle: slideUpStyle } = useSlideUp(0.8, 500);

  React.useEffect(() => {
    if (visible) {
      fadeAnim.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
      slideAnim.value = withTiming(0, { duration: 400, easing: Easing.out(Easing.cubic) });
    }
  }, [visible]);

  const modalStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
  }));

  const handleSave = () => {
    if (name.trim()) {
      setNewUserName(name);
      setNewUserGrade(grade);
      setNewUserAvatar(avatar);
      onSave(name, grade, avatar);
    }
  };

  return (
    <Animated.View style={[styles.modalOverlay, overlayStyle]} pointerEvents={visible ? 'auto' : 'none'}>
      <TouchableOpacity onPress={onClose} style={styles.modalOverlayTouch} />
      
      <Animated.View style={[styles.modalContent, modalStyle, slideUpStyle]}>
        <LinearGradient
          colors={theme.gradients.rainbow as unknown as readonly [string, string, ...string[]]}
          style={styles.modalGradient}
        >
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {initialData ? 'Edit Profile ✏️' : 'New Profile ✨'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.modalClose}>
              <Text style={{ fontSize: 24 }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalBody}
            keyboardShouldPersistTaps="handled"
          >
            {/* Name Input */}
            <View style={styles.modalField}>
              <Text style={styles.modalFieldLabel}>Name</Text>
              <TextInput
                style={styles.modalInput}
                value={name}
                onChangeText={setName}
                placeholder="Enter name"
                placeholderTextColor={theme.colors.textMuted}
                autoFocus={focused}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                maxLength={20}
                returnKeyType="next"
                autoCapitalize="words"
              />
            </View>

            {/* Avatar Selection */}
            <View style={styles.modalField}>
              <Text style={styles.modalFieldLabel}>Choose Avatar</Text>
              <View style={styles.avatarGrid}>
                {avatars.map((av: string) => (
                  <TouchableOpacity
                    key={av}
                    onPress={() => setAvatar(av)}
                    style={[
                      styles.avatarOption,
                      avatar === av && styles.avatarOptionSelected,
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.avatarOptionEmoji}>{av}</Text>
                    {avatar === av && (
                      <View style={styles.avatarOptionCheck}>
                        <Text style={{ fontSize: 12, color: theme.colors.surface }}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Grade Selection */}
            <View style={styles.modalField}>
              <Text style={styles.modalFieldLabel}>Grade Level</Text>
              <View style={styles.gradeGrid}>
                {grades.map((g: GradeLevel) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setGrade(g)}
                    style={[
                      styles.gradeOption,
                      grade === g && styles.gradeOptionSelected,
                    ]}
                    activeOpacity={0.8}
                    >
                      <Text style={[
                        styles.gradeOptionText,
                        grade === g && styles.gradeOptionTextSelected,
                      ]}>
                        {g === 'prek' ? 'Pre-K' : g === 'k' ? 'K' : g.replace('grade', 'Grade ')}
                      </Text>
                    </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity
              onPress={onClose}
              style={styles.modalCancelButton}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSave}
              style={[
                styles.modalSaveButton,
                isSaving && styles.modalSaveButtonDisabled,
              ]}
              disabled={!name.trim() || isSaving}
            >
              <LinearGradient
                colors={theme.gradients.primary as unknown as readonly [string, string, ...string[]]}
                style={styles.modalSaveButtonGradient}
              >
                <Text style={styles.modalSaveText}>
                  {isSaving ? 'Creating...' : (initialData ? 'Save Changes' : 'Create Profile')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>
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
    paddingTop: 40,
    paddingBottom: theme.spacing[8],
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing[6],
    paddingTop: 20,
  },
  headerTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: theme.spacing[1],
  },
  headerSubtitle: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  existingUsersSection: {
    marginBottom: theme.spacing[8],
  },
  sectionTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    marginBottom: theme.spacing[4],
    marginLeft: theme.spacing[1],
  },
  userGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[4],
    justifyContent: 'space-between',
  },
  userCard: {
    width: '48%',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[4],
    ...theme.shadows.md,
    position: 'relative',
  },
  userCardTouch: {
    flex: 1,
    alignItems: 'center',
  },
  userAvatarContainer: {
    position: 'relative',
    marginBottom: theme.spacing[3],
  },
  userAvatar: {
    fontSize: 64,
  },
  userAvatarGlow: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[500],
    opacity: 0.2,
    zIndex: -1,
  },
  userName: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 18,
    textAlign: 'center',
    marginBottom: theme.spacing[2],
  },
  userGradeBadge: {
    backgroundColor: theme.colors.primary[100],
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[1],
    paddingHorizontal: theme.spacing[3],
    marginBottom: theme.spacing[3],
  },
  userGradeText: {
    ...globalStyles.textCaption,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeights.semibold,
    fontSize: 11,
    textAlign: 'center',
  },
  userStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    paddingTop: theme.spacing[2],
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  userStat: {
    alignItems: 'center',
  },
  userStatValue: {
    ...globalStyles.textBody,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.bold,
    fontSize: 13,
  },
  userStatLabel: {
    ...globalStyles.textCaption,
    color: theme.colors.textMuted,
    fontSize: 9,
  },
  userCardEdit: {
    position: 'absolute',
    top: theme.spacing[2],
    right: theme.spacing[2],
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
  },
  addUserCard: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: theme.colors.primary[300],
    backgroundColor: theme.colors.primary[50],
  },
  addUserCardTouch: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing[4],
  },
  addUserIcon: {
    width: 72,
    height: 72,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[3],
  },
  addUserText: {
    ...globalStyles.textTitle,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeights.bold,
    textAlign: 'center',
    marginBottom: theme.spacing[1],
  },
  addUserSubtitle: {
    ...globalStyles.textCaption,
    color: theme.colors.primary[400],
    textAlign: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[6],
  },
  emptyStateIcon: {
    width: 120,
    height: 120,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: theme.spacing[5],
    ...theme.shadows.lg,
  },
  emptyStateTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: theme.spacing[2],
  },
  emptyStateText: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
    lineHeight: 24,
  },
  emptyStateButton: {
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    width: '80%',
    maxWidth: 280,
    ...theme.shadows.md,
  },
  emptyStateButtonGradient: {
    paddingVertical: theme.spacing[4],
    alignItems: 'center',
  },
  emptyStateButtonText: {
    ...globalStyles.textButton,
    fontSize: 17,
  },
  bottomDecoration: {
    paddingVertical: theme.spacing[4],
    alignItems: 'center',
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[5],
    zIndex: 1000,
  },
  modalOverlayTouch: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    maxHeight: '85%',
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
    marginBottom: theme.spacing[5],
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
  modalScroll: {
    maxHeight: 400,
  },
  modalBody: {
    gap: theme.spacing[5],
    paddingBottom: theme.spacing[4],
  },
  modalField: {
    gap: theme.spacing[2],
  },
  modalFieldLabel: {
    ...globalStyles.textBody,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  modalInput: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[3],
    ...globalStyles.textBody,
    color: theme.colors.surface,
    fontSize: 17,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  avatarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
    justifyContent: 'center',
  },
  avatarOption: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  avatarOptionSelected: {
    borderColor: theme.colors.surface,
    backgroundColor: 'rgba(255,255,255,0.25)',
    ...theme.shadows.glow,
  },
  avatarOptionEmoji: {
    fontSize: 28,
  },
  avatarOptionCheck: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 22,
    height: 22,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.success[500],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.surface,
  },
  gradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[2],
    justifyContent: 'center',
  },
  gradeOption: {
    minWidth: 70,
    height: 48,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[3],
    borderWidth: 2,
    borderColor: 'transparent',
  },
  gradeOptionSelected: {
    backgroundColor: theme.colors.primary[500],
    borderColor: theme.colors.surface,
    ...theme.shadows.glow,
  },
  gradeOptionText: {
    ...globalStyles.textBody,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  gradeOptionTextSelected: {
    color: theme.colors.surface,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: theme.spacing[3],
    marginTop: theme.spacing[2],
  },
  modalCancelButton: {
    flex: 1,
    borderRadius: theme.borderRadius.full,
    paddingVertical: theme.spacing[3],
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  modalCancelText: {
    ...globalStyles.textButton,
    color: theme.colors.surface,
    fontWeight: theme.typography.fontWeights.semibold,
  },
  modalSaveButton: {
    flex: 1,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  modalSaveButtonDisabled: {
    opacity: 0.6,
  },
  modalSaveButtonGradient: {
    paddingVertical: theme.spacing[3],
    alignItems: 'center',
  },
  modalSaveText: {
    ...globalStyles.textButton,
    fontWeight: theme.typography.fontWeights.bold,
  },
});