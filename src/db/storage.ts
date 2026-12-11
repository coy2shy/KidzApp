// src/db/storage.ts
import { Platform } from 'react-native';
import { UserProfile, ActivityProgress, Achievement, DailyStats } from '@/types';
import { generateId } from '@/utils/id';

// Web storage implementation using localStorage
const STORAGE_KEYS = {
  USERS: 'kidzapp_users',
  ACTIVITY_PROGRESS: 'kidzapp_activity_progress',
  ACHIEVEMENTS: 'kidzapp_achievements',
  DAILY_STATS: 'kidzapp_daily_stats',
  LEARNING_PATH_PROGRESS: 'kidzapp_learning_path_progress',
  APP_SETTINGS: 'kidzapp_app_settings',
  SYNC_QUEUE: 'kidzapp_sync_queue',
};

function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.warn('Failed to save to localStorage:', e);
  }
}

// User operations
export async function createUserWeb(user: UserProfile): Promise<void> {
  const users = getFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
  users.push(user);
  setToStorage(STORAGE_KEYS.USERS, users);
}

export async function getUserWeb(id: string): Promise<UserProfile | null> {
  const users = getFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
  return users.find(u => u.id === id) || null;
}

export async function getAllUsersWeb(): Promise<UserProfile[]> {
  return getFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
}

export async function updateUserWeb(user: UserProfile): Promise<void> {
  const users = getFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
  const idx = users.findIndex(u => u.id === user.id);
  if (idx >= 0) {
    users[idx] = user;
    setToStorage(STORAGE_KEYS.USERS, users);
  }
}

export async function deleteUserWeb(id: string): Promise<void> {
  const users = getFromStorage<UserProfile[]>(STORAGE_KEYS.USERS, []);
  setToStorage(STORAGE_KEYS.USERS, users.filter(u => u.id !== id));

  const progress = getFromStorage<ActivityProgress[]>(STORAGE_KEYS.ACTIVITY_PROGRESS, []);
  setToStorage(STORAGE_KEYS.ACTIVITY_PROGRESS, progress.filter(p => p.userId !== id));

  const achievements = getFromStorage<any[]>(STORAGE_KEYS.ACHIEVEMENTS, []);
  setToStorage(
    STORAGE_KEYS.ACHIEVEMENTS,
    achievements.filter(a => a.userId !== id && !(typeof a.id === 'string' && a.id.startsWith(id)))
  );

  const dailyStats = getFromStorage<any[]>(STORAGE_KEYS.DAILY_STATS, []);
  setToStorage(STORAGE_KEYS.DAILY_STATS, dailyStats.filter(s => s.userId !== id));

  const pathProgress = getFromStorage<any[]>(STORAGE_KEYS.LEARNING_PATH_PROGRESS, []);
  setToStorage(STORAGE_KEYS.LEARNING_PATH_PROGRESS, pathProgress.filter(p => p.userId !== id));
}

// Activity progress
export async function getActivityProgressWeb(userId: string, activityId: string): Promise<ActivityProgress | null> {
  const progress = getFromStorage<ActivityProgress[]>(STORAGE_KEYS.ACTIVITY_PROGRESS, []);
  return progress.find(p => p.userId === userId && p.activityId === activityId) || null;
}

export async function getUserActivityProgressWeb(userId: string): Promise<ActivityProgress[]> {
  const progress = getFromStorage<ActivityProgress[]>(STORAGE_KEYS.ACTIVITY_PROGRESS, []);
  return progress.filter(p => p.userId === userId);
}

export async function saveActivityProgressWeb(progress: ActivityProgress): Promise<void> {
  const allProgress = getFromStorage<ActivityProgress[]>(STORAGE_KEYS.ACTIVITY_PROGRESS, []);
  const idx = allProgress.findIndex(p => p.userId === progress.userId && p.activityId === progress.activityId);
  if (idx >= 0) {
    allProgress[idx] = progress;
  } else {
    allProgress.push(progress);
  }
  setToStorage(STORAGE_KEYS.ACTIVITY_PROGRESS, allProgress);
}

// Achievements
export async function getUserAchievementsWeb(userId: string): Promise<Achievement[]> {
  const achievements = getFromStorage<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, []);
  return achievements.filter(a => a.id.startsWith(userId));
}

export async function saveAchievementWeb(achievement: Achievement): Promise<void> {
  const achievements = getFromStorage<Achievement[]>(STORAGE_KEYS.ACHIEVEMENTS, []);
  const idx = achievements.findIndex(a => a.id === achievement.id);
  if (idx >= 0) {
    achievements[idx] = achievement;
  } else {
    achievements.push(achievement);
  }
  setToStorage(STORAGE_KEYS.ACHIEVEMENTS, achievements);
}

// Daily stats
export async function getDailyStatsWeb(userId: string, date: string): Promise<DailyStats | null> {
  const stats = getFromStorage<DailyStats[]>(STORAGE_KEYS.DAILY_STATS, []);
  return stats.find(s => s.date === date) || null;
}

export async function getRecentDailyStatsWeb(userId: string, days: number = 30): Promise<DailyStats[]> {
  const stats = getFromStorage<DailyStats[]>(STORAGE_KEYS.DAILY_STATS, []);
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  return stats
    .filter(s => new Date(s.date) >= cutoffDate)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function saveDailyStatsWeb(userId: string, stats: DailyStats): Promise<void> {
  const allStats = getFromStorage<DailyStats[]>(STORAGE_KEYS.DAILY_STATS, []);
  const idx = allStats.findIndex(s => s.date === stats.date);
  if (idx >= 0) {
    allStats[idx] = stats;
  } else {
    allStats.push(stats);
  }
  setToStorage(STORAGE_KEYS.DAILY_STATS, allStats);
}

// Learning paths
export async function getLearningPathProgressWeb(userId: string, pathId: string): Promise<any> {
  const progress = getFromStorage<any[]>(STORAGE_KEYS.LEARNING_PATH_PROGRESS, []);
  return progress.find(p => p.userId === userId && p.pathId === pathId) || null;
}

export async function saveLearningPathProgressWeb(progress: any): Promise<void> {
  const allProgress = getFromStorage<any[]>(STORAGE_KEYS.LEARNING_PATH_PROGRESS, []);
  const idx = allProgress.findIndex(p => p.userId === progress.userId && p.pathId === progress.pathId);
  if (idx >= 0) {
    allProgress[idx] = progress;
  } else {
    allProgress.push(progress);
  }
  setToStorage(STORAGE_KEYS.LEARNING_PATH_PROGRESS, allProgress);
}

// App settings
export async function getAppSettingWeb(key: string): Promise<string | null> {
  const settings = getFromStorage<Record<string, string>>(STORAGE_KEYS.APP_SETTINGS, {});
  return settings[key] || null;
}

export async function setAppSettingWeb(key: string, value: string): Promise<void> {
  const settings = getFromStorage<Record<string, string>>(STORAGE_KEYS.APP_SETTINGS, {});
  settings[key] = value;
  setToStorage(STORAGE_KEYS.APP_SETTINGS, settings);
}

// Sync queue
export async function addToSyncQueueWeb(operation: string, tableName: string, recordId: string, data: any): Promise<void> {
  const queue = getFromStorage<any[]>(STORAGE_KEYS.SYNC_QUEUE, []);
  queue.push({
    id: generateId(),
    operation,
    table_name: tableName,
    record_id: recordId,
    data_json: JSON.stringify(data),
    created_at: new Date().toISOString(),
    retries: 0,
  });
  setToStorage(STORAGE_KEYS.SYNC_QUEUE, queue);
}

export async function getSyncQueueWeb(limit: number = 50): Promise<any[]> {
  const queue = getFromStorage<any[]>(STORAGE_KEYS.SYNC_QUEUE, []);
  return queue.slice(0, limit);
}

export async function removeFromSyncQueueWeb(id: string): Promise<void> {
  const queue = getFromStorage<any[]>(STORAGE_KEYS.SYNC_QUEUE, []);
  const filtered = queue.filter(item => item.id !== id);
  setToStorage(STORAGE_KEYS.SYNC_QUEUE, filtered);
}

export async function incrementSyncRetryWeb(id: string): Promise<void> {
  const queue = getFromStorage<any[]>(STORAGE_KEYS.SYNC_QUEUE, []);
  const item = queue.find(q => q.id === id);
  if (item) {
    item.retries += 1;
    setToStorage(STORAGE_KEYS.SYNC_QUEUE, queue);
  }
}

// Utility
export async function clearAllDataWeb(): Promise<void> {
  Object.values(STORAGE_KEYS).forEach(key => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    }
  });
}

export async function closeDatabaseWeb(): Promise<void> {
  // No-op for web
}

// Platform-specific exports
const isWeb = Platform.OS === 'web';

export async function createUser(user: UserProfile): Promise<void> {
  return isWeb ? createUserWeb(user) : (await import('./database')).createUser(user);
}

export async function getUser(id: string): Promise<UserProfile | null> {
  return isWeb ? getUserWeb(id) : (await import('./database')).getUser(id);
}

export async function getAllUsers(): Promise<UserProfile[]> {
  return isWeb ? getAllUsersWeb() : (await import('./database')).getAllUsers();
}

export async function updateUser(user: UserProfile): Promise<void> {
  return isWeb ? updateUserWeb(user) : (await import('./database')).updateUser(user);
}

export async function deleteUser(id: string): Promise<void> {
  return isWeb ? deleteUserWeb(id) : (await import('./database')).deleteUser(id);
}

export async function getActivityProgress(userId: string, activityId: string): Promise<ActivityProgress | null> {
  return isWeb ? getActivityProgressWeb(userId, activityId) : (await import('./database')).getActivityProgress(userId, activityId);
}

export async function getUserActivityProgress(userId: string): Promise<ActivityProgress[]> {
  return isWeb ? getUserActivityProgressWeb(userId) : (await import('./database')).getUserActivityProgress(userId);
}

export async function saveActivityProgress(progress: ActivityProgress): Promise<void> {
  return isWeb ? saveActivityProgressWeb(progress) : (await import('./database')).saveActivityProgress(progress);
}

export async function getUserAchievements(userId: string): Promise<Achievement[]> {
  return isWeb ? getUserAchievementsWeb(userId) : (await import('./database')).getUserAchievements(userId);
}

export async function saveAchievement(achievement: Achievement): Promise<void> {
  return isWeb ? saveAchievementWeb(achievement) : (await import('./database')).saveAchievement(achievement);
}

export async function getDailyStats(userId: string, date: string): Promise<DailyStats | null> {
  return isWeb ? getDailyStatsWeb(userId, date) : (await import('./database')).getDailyStats(userId, date);
}

export async function getRecentDailyStats(userId: string, days: number = 30): Promise<DailyStats[]> {
  return isWeb ? getRecentDailyStatsWeb(userId, days) : (await import('./database')).getRecentDailyStats(userId, days);
}

export async function saveDailyStats(userId: string, stats: DailyStats): Promise<void> {
  return isWeb ? saveDailyStatsWeb(userId, stats) : (await import('./database')).saveDailyStats(userId, stats);
}

export async function getLearningPathProgress(userId: string, pathId: string): Promise<any> {
  return isWeb ? getLearningPathProgressWeb(userId, pathId) : (await import('./database')).getLearningPathProgress(userId, pathId);
}

export async function saveLearningPathProgress(progress: any): Promise<void> {
  return isWeb ? saveLearningPathProgressWeb(progress) : (await import('./database')).saveLearningPathProgress(progress);
}

export async function getAppSetting(key: string): Promise<string | null> {
  return isWeb ? getAppSettingWeb(key) : (await import('./database')).getAppSetting(key);
}

export async function setAppSetting(key: string, value: string): Promise<void> {
  return isWeb ? setAppSettingWeb(key, value) : (await import('./database')).setAppSetting(key, value);
}

export async function addToSyncQueue(operation: string, tableName: string, recordId: string, data: any): Promise<void> {
  return isWeb ? addToSyncQueueWeb(operation, tableName, recordId, data) : (await import('./database')).addToSyncQueue(operation, tableName, recordId, data);
}

export async function getSyncQueue(limit: number = 50): Promise<any[]> {
  return isWeb ? getSyncQueueWeb(limit) : (await import('./database')).getSyncQueue(limit);
}

export async function removeFromSyncQueue(id: string): Promise<void> {
  return isWeb ? removeFromSyncQueueWeb(id) : (await import('./database')).removeFromSyncQueue(id);
}

export async function incrementSyncRetry(id: string): Promise<void> {
  return isWeb ? incrementSyncRetryWeb(id) : (await import('./database')).incrementSyncRetry(id);
}

export async function clearAllData(): Promise<void> {
  return isWeb ? clearAllDataWeb() : (await import('./database')).clearAllData();
}

export async function closeDatabase(): Promise<void> {
  return isWeb ? closeDatabaseWeb() : (await import('./database')).closeDatabase();
}

// Initialize default users for web
export async function initWebStorage(): Promise<void> {
  if (!isWeb) return;
  
  const existingUsers = await getAllUsersWeb();
  if (existingUsers.length === 0) {
    const defaultUser: UserProfile = {
      id: 'demo-user-1',
      name: 'Alex',
      avatar: '👦',
      age: 6,
      grade: 'grade1',
      createdAt: new Date(),
      lastActiveAt: new Date(),
      settings: {
        soundEnabled: true,
        musicEnabled: true,
        hapticsEnabled: true,
        language: 'en',
        difficulty: 'easy',
        dailyGoalMinutes: 15,
      },
      stats: {
        totalStars: 127,
        streak: 7,
        totalTime: 420,
        activitiesCompleted: 23,
        lastActive: Date.now(),
      },
    };
    await createUserWeb(defaultUser);
  }
}