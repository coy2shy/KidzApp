// src/utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  USER_PREFERENCES: '@kidzapp:user_preferences',
  OFFLINE_QUEUE: '@kidzapp:offline_queue',
  LAST_SYNC: '@kidzapp:last_sync',
  APP_SETTINGS: '@kidzapp:app_settings',
  CACHED_ACTIVITIES: '@kidzapp:cached_activities',
  CACHED_PROGRESS: '@kidzapp:cached_progress',
} as const;

export async function setItem<T>(key: string, value: T): Promise<void> {
  try {
    const json = JSON.stringify(value);
    await AsyncStorage.setItem(key, json);
  } catch (error) {
    console.error(`Failed to set storage item ${key}:`, error);
  }
}

export async function getItem<T>(key: string, defaultValue: T | null = null): Promise<T | null> {
  try {
    const json = await AsyncStorage.getItem(key);
    return json ? JSON.parse(json) : defaultValue;
  } catch (error) {
    console.error(`Failed to get storage item ${key}:`, error);
    return defaultValue;
  }
}

export async function removeItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove storage item ${key}:`, error);
  }
}

export async function clearAll(): Promise<void> {
  try {
    await AsyncStorage.clear();
  } catch (error) {
    console.error('Failed to clear storage:', error);
  }
}

export async function getAllKeys(): Promise<string[]> {
  try {
    const keys = await AsyncStorage.getAllKeys();
    return [...keys];
  } catch (error) {
    console.error('Failed to get all keys:', error);
    return [];
  }
}

// Specific storage functions
export async function saveUserPreferences(preferences: any): Promise<void> {
  await setItem(STORAGE_KEYS.USER_PREFERENCES, preferences);
}

export async function getUserPreferences(): Promise<any> {
  return getItem(STORAGE_KEYS.USER_PREFERENCES, {
    soundEnabled: true,
    musicEnabled: true,
    hapticsEnabled: true,
    language: 'en',
    difficulty: 'easy',
    dailyGoalMinutes: 15,
  });
}

export async function addToOfflineQueue(operation: string, data: any): Promise<void> {
  const queue = await getItem<any[]>(STORAGE_KEYS.OFFLINE_QUEUE, []) || [];
  queue.push({
    id: Date.now().toString(),
    operation,
    data,
    timestamp: Date.now(),
  });
  await setItem(STORAGE_KEYS.OFFLINE_QUEUE, queue);
}

export async function getOfflineQueue(): Promise<any[]> {
  const queue = await getItem<any[]>(STORAGE_KEYS.OFFLINE_QUEUE, []);
  return queue || [];
}

export async function clearOfflineQueue(): Promise<void> {
  await setItem(STORAGE_KEYS.OFFLINE_QUEUE, []);
}

export async function setLastSync(timestamp: number): Promise<void> {
  await setItem(STORAGE_KEYS.LAST_SYNC, timestamp);
}

export async function getLastSync(): Promise<number | null> {
  return getItem(STORAGE_KEYS.LAST_SYNC, null);
}

export async function cacheActivities(activities: any[]): Promise<void> {
  await setItem(STORAGE_KEYS.CACHED_ACTIVITIES, {
    data: activities,
    timestamp: Date.now(),
  });
}

export async function getCachedActivities(): Promise<{ data: any[]; timestamp: number } | null> {
  return getItem(STORAGE_KEYS.CACHED_ACTIVITIES, null);
}

export async function cacheProgress(progress: any): Promise<void> {
  await setItem(STORAGE_KEYS.CACHED_PROGRESS, {
    data: progress,
    timestamp: Date.now(),
  });
}

export async function getCachedProgress(): Promise<any | null> {
  return getItem(STORAGE_KEYS.CACHED_PROGRESS, null);
}