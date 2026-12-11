// src/index.ts - Main exports
export * from './types';
export * from './styles/theme';
export * from './styles/global';
export * from './context/AppContext';
export * from './hooks/useAudio';
export * from './hooks/useAnimations';
export * from './db/database';
export * from './db/schema';
export * from './utils/helpers';
export * from './utils/storage';

// Components
export { ActivityCard } from './components/ActivityCard';
export { LearningPathCard } from './components/LearningPathCard';
export { Star } from './components/Star';
export { Cloud } from './components/Cloud';
export { GreetingHeader } from './components/GreetingHeader';
export { StatsBar } from './components/StatsBar';
export { CategoryRow } from './components/CategoryRow';