// src/types/index.ts
export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  age: number;
  grade: 'prek' | 'k' | 'grade1' | 'grade2' | 'grade3' | 'grade4' | 'grade5';
  createdAt: Date;
  lastActiveAt: Date;
  settings: UserSettings;
  stats: UserStats;
}

export interface UserStats {
  totalStars: number;
  streak: number;
  totalTime: number;
  activitiesCompleted: number;
  lastActive: number;
}

export interface UserSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  hapticsEnabled: boolean;
  language: 'en' | 'es';
  difficulty: 'easy' | 'medium' | 'hard';
  dailyGoalMinutes: number;
}

export interface ActivityProgress {
  id: string;
  userId: string;
  activityId: string;
  completed: boolean;
  score: number;
  starsEarned: number;
  timeSpent: number;
  completedAt?: Date;
  attempts: number;
  bestScore: number;
}

export interface Activity {
  id: string;
  title: string;
  description: string;
  category: 'abc' | 'math' | 'reading' | 'logic' | 'creativity' | 'world';
  grade: 'prek' | 'k' | 'grade1' | 'grade2' | 'grade3' | 'grade4' | 'grade5';
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedMinutes: number;
  icon: string;
  color: string;
  gradient: string[];
  content: ActivityContent;
  rewards: ActivityRewards;
  prerequisites?: string[];
}

export interface ActivityContent {
  type: 'trace' | 'match' | 'count' | 'read' | 'puzzle' | 'draw' | 'memory' | 'sequence';
  data: any;
  instructions: string;
  audioInstructions?: string;
}

export interface ActivityRewards {
  stars: number;
  coins: number;
  badge?: string;
  unlocks?: string[];
}

export interface LearningPath {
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

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
  requirement: {
    type: 'activities' | 'stars' | 'streak' | 'category' | 'perfect';
    value: number;
    category?: string;
  };
  unlockedAt?: Date;
  progress: number;
}

export interface DailyStats {
  date: string;
  minutesSpent: number;
  activitiesCompleted: number;
  starsEarned: number;
  streak: number;
}

export interface AppState {
  currentUser: UserProfile | null;
  users: UserProfile[];
  isOnboarding: boolean;
  hasCompletedSetup: boolean;
}