// src/db/database.ts
import * as SQLite from 'expo-sqlite';
import { SCHEMA, getAllMigrations } from './schema';
import { UserProfile, ActivityProgress, Achievement, DailyStats, LearningPath } from '@/types';
import { generateId } from '@/utils/id';

let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;

  db = await SQLite.openDatabaseAsync('kidzapp.db');
  
  // Enable WAL mode for better performance
  await db.execAsync('PRAGMA journal_mode = WAL;');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  
  // Run migrations
  await runMigrations(db);
  
  return db;
}

async function runMigrations(database: SQLite.SQLiteDatabase): Promise<void> {
  const migrations = getAllMigrations();
  
  for (const migration of migrations) {
    await database.execAsync(migration);
  }
  
  // Create version tracking table
  await database.execAsync(`
    CREATE TABLE IF NOT EXISTS schema_version (
      version INTEGER PRIMARY KEY,
      applied_at TEXT NOT NULL
    );
  `);
  
  // Apply any missing migrations
  for (let i = 1; i <= migrations.length; i++) {
    const existing = await database.getFirstAsync<{ version: number }>(
      'SELECT version FROM schema_version WHERE version = ?', [i]
    );
    
    if (!existing) {
      await database.execAsync(migrations[i - 1]);
      await database.runAsync(
        'INSERT INTO schema_version (version, applied_at) VALUES (?, datetime("now"))',
        [i]
      );
    }
  }
}

export function getDatabase(): SQLite.SQLiteDatabase | null {
  return db;
}

// User operations
export async function createUser(user: UserProfile): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    `INSERT INTO users (id, name, avatar, age, grade, created_at, last_active_at, settings_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      user.id,
      user.name,
      user.avatar,
      user.age,
      user.grade,
      user.createdAt.toISOString(),
      user.lastActiveAt.toISOString(),
      JSON.stringify(user.settings),
    ]
  );
}

export async function getUser(id: string): Promise<UserProfile | null> {
  const database = await initDatabase();
  const row = await database.getFirstAsync<any>(
    'SELECT * FROM users WHERE id = ?', [id]
  );
  
  if (!row) return null;
  
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    age: row.age,
    grade: row.grade,
    createdAt: new Date(row.created_at),
    lastActiveAt: new Date(row.last_active_at),
    settings: JSON.parse(row.settings_json),
    stats: {
      totalStars: 0,
      streak: 0,
      totalTime: 0,
      activitiesCompleted: 0,
      lastActive: row.last_active_at ? new Date(row.last_active_at).getTime() : Date.now(),
    },
  };
}

export async function getAllUsers(): Promise<UserProfile[]> {
  const database = await initDatabase();
  const rows = await database.getAllAsync<any>('SELECT * FROM users ORDER BY last_active_at DESC');
  
  return rows.map(row => ({
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    age: row.age,
    grade: row.grade,
    createdAt: new Date(row.created_at),
    lastActiveAt: new Date(row.last_active_at),
    settings: JSON.parse(row.settings_json),
    stats: {
      totalStars: 0,
      streak: 0,
      totalTime: 0,
      activitiesCompleted: 0,
      lastActive: row.last_active_at ? new Date(row.last_active_at).getTime() : Date.now(),
    },
  }));
}

export async function updateUser(user: UserProfile): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    `UPDATE users SET name = ?, avatar = ?, age = ?, grade = ?, last_active_at = ?, settings_json = ?
     WHERE id = ?`,
    [
      user.name,
      user.avatar,
      user.age,
      user.grade,
      user.lastActiveAt.toISOString(),
      JSON.stringify(user.settings),
      user.id,
    ]
  );
}

export async function deleteUser(id: string): Promise<void> {
  const database = await initDatabase();
  // Explicit deletes for user-owned rows (in addition to ON DELETE CASCADE,
  // which requires PRAGMA foreign_keys = ON on this connection).
  await database.withTransactionAsync(async () => {
    await database.runAsync('DELETE FROM activity_progress WHERE user_id = ?', [id]);
    await database.runAsync('DELETE FROM achievements WHERE user_id = ?', [id]);
    await database.runAsync('DELETE FROM daily_stats WHERE user_id = ?', [id]);
    await database.runAsync('DELETE FROM learning_path_progress WHERE user_id = ?', [id]);
    await database.runAsync('DELETE FROM users WHERE id = ?', [id]);
  });
}

// Activity progress operations
export async function getActivityProgress(userId: string, activityId: string): Promise<ActivityProgress | null> {
  const database = await initDatabase();
  const row = await database.getFirstAsync<any>(
    'SELECT * FROM activity_progress WHERE user_id = ? AND activity_id = ?',
    [userId, activityId]
  );
  
  if (!row) return null;
  
  return {
    id: row.id,
    userId: row.user_id,
    activityId: row.activity_id,
    completed: Boolean(row.completed),
    score: row.score,
    starsEarned: row.stars_earned,
    timeSpent: row.time_spent,
    completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
    attempts: row.attempts,
    bestScore: row.best_score,
  };
}

export async function getUserActivityProgress(userId: string): Promise<ActivityProgress[]> {
  const database = await initDatabase();
  const rows = await database.getAllAsync<any>(
    'SELECT * FROM activity_progress WHERE user_id = ?', [userId]
  );
  
  return rows.map(row => ({
    id: row.id,
    userId: row.user_id,
    activityId: row.activity_id,
    completed: Boolean(row.completed),
    score: row.score,
    starsEarned: row.stars_earned,
    timeSpent: row.time_spent,
    completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
    attempts: row.attempts,
    bestScore: row.best_score,
  }));
}

export async function saveActivityProgress(progress: ActivityProgress): Promise<void> {
  const database = await initDatabase();
  
  const existing = await database.getFirstAsync<any>(
    'SELECT id FROM activity_progress WHERE user_id = ? AND activity_id = ?',
    [progress.userId, progress.activityId]
  );
  
  if (existing) {
    await database.runAsync(
      `UPDATE activity_progress SET completed = ?, score = ?, stars_earned = ?, time_spent = ?, 
       completed_at = ?, attempts = ?, best_score = ? WHERE id = ?`,
      [
        progress.completed ? 1 : 0,
        progress.score,
        progress.starsEarned,
        progress.timeSpent,
        progress.completedAt?.toISOString() || null,
        progress.attempts,
        progress.bestScore,
        existing.id,
      ]
    );
  } else {
    await database.runAsync(
      `INSERT INTO activity_progress (id, user_id, activity_id, completed, score, stars_earned, 
       time_spent, completed_at, attempts, best_score)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        progress.id,
        progress.userId,
        progress.activityId,
        progress.completed ? 1 : 0,
        progress.score,
        progress.starsEarned,
        progress.timeSpent,
        progress.completedAt?.toISOString() || null,
        progress.attempts,
        progress.bestScore,
      ]
    );
  }
}

// Achievements
export async function getUserAchievements(userId: string): Promise<Achievement[]> {
  const database = await initDatabase();
  const rows = await database.getAllAsync<any>(
    'SELECT * FROM achievements WHERE user_id = ?', [userId]
  );
  
  return rows.map(row => ({
    id: row.achievement_id,
    title: '',
    description: '',
    icon: '',
    color: '',
    requirement: { type: 'activities', value: 0 },
    unlockedAt: row.unlocked_at ? new Date(row.unlocked_at) : undefined,
    progress: row.progress,
  }));
}

export async function saveAchievement(achievement: Achievement): Promise<void> {
  const database = await initDatabase();
  
  const existing = await database.getFirstAsync<any>(
    'SELECT id FROM achievements WHERE user_id = ? AND achievement_id = ?',
    [achievement.id, achievement.id]
  );
  
  if (existing) {
    await database.runAsync(
      'UPDATE achievements SET unlocked_at = ?, progress = ? WHERE id = ?',
      [achievement.unlockedAt?.toISOString() || null, achievement.progress, existing.id]
    );
  } else {
    await database.runAsync(
      'INSERT INTO achievements (id, user_id, achievement_id, unlocked_at, progress) VALUES (?, ?, ?, ?, ?)',
      [
        achievement.id,
        achievement.id,
        achievement.id,
        achievement.unlockedAt?.toISOString() || null,
        achievement.progress,
      ]
    );
  }
}

// Daily stats
export async function getDailyStats(userId: string, date: string): Promise<DailyStats | null> {
  const database = await initDatabase();
  const row = await database.getFirstAsync<any>(
    'SELECT * FROM daily_stats WHERE user_id = ? AND date = ?',
    [userId, date]
  );
  
  if (!row) return null;
  
  return {
    date: row.date,
    minutesSpent: row.minutes_spent,
    activitiesCompleted: row.activities_completed,
    starsEarned: row.stars_earned,
    streak: row.streak,
  };
}

export async function getRecentDailyStats(userId: string, days: number = 30): Promise<DailyStats[]> {
  const database = await initDatabase();
  const rows = await database.getAllAsync<any>(
    `SELECT * FROM daily_stats WHERE user_id = ? AND date >= date('now', '-${days} days')
     ORDER BY date DESC`,
    [userId]
  );
  
  return rows.map(row => ({
    date: row.date,
    minutesSpent: row.minutes_spent,
    activitiesCompleted: row.activities_completed,
    starsEarned: row.stars_earned,
    streak: row.streak,
  }));
}

export async function saveDailyStats(userId: string, stats: DailyStats): Promise<void> {
  const database = await initDatabase();
  
  const existing = await database.getFirstAsync<any>(
    'SELECT id FROM daily_stats WHERE user_id = ? AND date = ?',
    [userId, stats.date]
  );
  
  if (existing) {
    await database.runAsync(
      `UPDATE daily_stats SET minutes_spent = ?, activities_completed = ?, stars_earned = ?, streak = ?
       WHERE id = ?`,
      [stats.minutesSpent, stats.activitiesCompleted, stats.starsEarned, stats.streak, existing.id]
    );
  } else {
    await database.runAsync(
      `INSERT INTO daily_stats (id, user_id, date, minutes_spent, activities_completed, stars_earned, streak)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        generateId(),
        userId,
        stats.date,
        stats.minutesSpent,
        stats.activitiesCompleted,
        stats.starsEarned,
        stats.streak,
      ]
    );
  }
}

// Learning paths
export async function getLearningPathProgress(userId: string, pathId: string): Promise<any> {
  const database = await initDatabase();
  const row = await database.getFirstAsync<any>(
    'SELECT * FROM learning_path_progress WHERE user_id = ? AND path_id = ?',
    [userId, pathId]
  );
  
  if (!row) return null;
  
  return {
    id: row.id,
    userId: row.user_id,
    pathId: row.path_id,
    completedActivities: JSON.parse(row.completed_activities),
    currentActivityIndex: row.current_activity_index,
    completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
  };
}

export async function saveLearningPathProgress(progress: any): Promise<void> {
  const database = await initDatabase();
  
  const existing = await database.getFirstAsync<any>(
    'SELECT id FROM learning_path_progress WHERE user_id = ? AND path_id = ?',
    [progress.userId, progress.pathId]
  );
  
  if (existing) {
    await database.runAsync(
      `UPDATE learning_path_progress SET completed_activities = ?, current_activity_index = ?, completed_at = ?
       WHERE id = ?`,
      [
        JSON.stringify(progress.completedActivities),
        progress.currentActivityIndex,
        progress.completedAt?.toISOString() || null,
        existing.id,
      ]
    );
  } else {
    await database.runAsync(
      `INSERT INTO learning_path_progress (id, user_id, path_id, completed_activities, current_activity_index, completed_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        progress.id,
        progress.userId,
        progress.pathId,
        JSON.stringify(progress.completedActivities),
        progress.currentActivityIndex,
        progress.completedAt?.toISOString() || null,
      ]
    );
  }
}

// App settings
export async function getAppSetting(key: string): Promise<string | null> {
  const database = await initDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_settings WHERE key = ?', [key]
  );
  return row?.value || null;
}

export async function setAppSetting(key: string, value: string): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO app_settings (key, value) VALUES (?, ?)',
    [key, value]
  );
}

// Sync queue
export async function addToSyncQueue(operation: string, tableName: string, recordId: string, data: any): Promise<void> {
  const database = await initDatabase();
  await database.runAsync(
    `INSERT INTO sync_queue (id, operation, table_name, record_id, data_json, created_at, retries)
     VALUES (?, ?, ?, ?, ?, datetime("now"), 0)`,
    [crypto.randomUUID(), operation, tableName, recordId, JSON.stringify(data)]
  );
}

export async function getSyncQueue(limit: number = 50): Promise<any[]> {
  const database = await initDatabase();
  return database.getAllAsync<any>(
    'SELECT * FROM sync_queue ORDER BY created_at ASC LIMIT ?', [limit]
  );
}

export async function removeFromSyncQueue(id: string): Promise<void> {
  const database = await initDatabase();
  await database.runAsync('DELETE FROM sync_queue WHERE id = ?', [id]);
}

export async function incrementSyncRetry(id: string): Promise<void> {
  const database = await initDatabase();
  await database.runAsync('UPDATE sync_queue SET retries = retries + 1 WHERE id = ?', [id]);
}

// Utility
export async function clearAllData(): Promise<void> {
  const database = await initDatabase();
  await database.execAsync(`
    DELETE FROM activity_progress;
    DELETE FROM achievements;
    DELETE FROM daily_stats;
    DELETE FROM learning_path_progress;
    DELETE FROM users;
    DELETE FROM sync_queue;
  `);
}

export async function closeDatabase(): Promise<void> {
  if (db) {
    await db.closeAsync();
    db = null;
  }
}