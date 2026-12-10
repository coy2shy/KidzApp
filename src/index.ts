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
export { default as AppNavigator } from './navigation/AppNavigator';

// Components
export { ActivityCard } from './components/ActivityCard';
export { LearningPathCard } from './components/LearningPathCard';
export { Star } from './components/Star';
export { Cloud } from './components/Cloud';
export { GreetingHeader } from './components/GreetingHeader';
export { StatsBar } from './components/StatsBar';
export { CategoryRow } from './components/CategoryRow';

// Screens
import HomeScreen from './screens/HomeScreen';
import LearningPathsScreen from './screens/LearningPathsScreen';
import ActivitiesScreen from './screens/ActivitiesScreen';
import ProfileScreen from './screens/ProfileScreen';
import ActivityDetailScreen from './screens/ActivityDetailScreen';
import ParentDashboardScreen from './screens/ParentDashboardScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import UserSelectionScreen from './screens/UserSelectionScreen';

export { HomeScreen, LearningPathsScreen, ActivitiesScreen, ProfileScreen, ActivityDetailScreen, ParentDashboardScreen, OnboardingScreen, UserSelectionScreen };