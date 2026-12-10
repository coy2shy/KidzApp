// src/db/schema.ts
export const DATABASE_VERSION = 1;

export const SCHEMA = `
  -- Users table
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    avatar TEXT NOT NULL,
    age INTEGER NOT NULL,
    grade TEXT NOT NULL CHECK (grade IN ('prek', 'k', 'grade1', 'grade2', 'grade3', 'grade4', 'grade5')),
    created_at TEXT NOT NULL,
    last_active_at TEXT NOT NULL,
    settings_json TEXT NOT NULL
  );

  -- Activity progress table
  CREATE TABLE IF NOT EXISTS activity_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    activity_id TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    score INTEGER NOT NULL DEFAULT 0,
    stars_earned INTEGER NOT NULL DEFAULT 0,
    time_spent INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    best_score INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  -- Achievements table
  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    achievement_id TEXT NOT NULL,
    unlocked_at TEXT,
    progress INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  -- Daily stats table
  CREATE TABLE IF NOT EXISTS daily_stats (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    minutes_spent INTEGER NOT NULL DEFAULT 0,
    activities_completed INTEGER NOT NULL DEFAULT 0,
    stars_earned INTEGER NOT NULL DEFAULT 0,
    streak INTEGER NOT NULL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
  CREATE UNIQUE INDEX IF NOT EXISTS idx_daily_stats_user_date ON daily_stats(user_id, date);

  -- Learning paths progress
  CREATE TABLE IF NOT EXISTS learning_path_progress (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    path_id TEXT NOT NULL,
    completed_activities TEXT NOT NULL DEFAULT '[]',
    current_activity_index INTEGER NOT NULL DEFAULT 0,
    completed_at TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  -- Settings table (app-wide)
  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  -- Offline sync queue
  CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    operation TEXT NOT NULL,
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    data_json TEXT NOT NULL,
    created_at TEXT NOT NULL,
    retries INTEGER NOT NULL DEFAULT 0
  );
`;

export const MIGRATIONS: Record<number, string> = {
  1: SCHEMA,
};

export function getMigration(version: number): string | null {
  return MIGRATIONS[version] || null;
}

export function getAllMigrations(): string[] {
  return Object.keys(MIGRATIONS)
    .map(Number)
    .sort((a, b) => a - b)
    .map(v => MIGRATIONS[v]);
}