// src/navigation/AppNavigator.tsx
import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { LinearGradient } from 'expo-linear-gradient';
import { Animated, StyleSheet, Dimensions } from 'react-native';

// Screen imports
import HomeScreen from '@/screens/HomeScreen';
import LearningPathsScreen from '@/screens/LearningPathsScreen';
import ActivitiesScreen from '@/screens/ActivitiesScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import ParentDashboardScreen from '@/screens/ParentDashboardScreen';
import ActivityDetailScreen from '@/screens/ActivityDetailScreen';
import OnboardingScreen from '@/screens/OnboardingScreen';
import UserSelectionScreen from '@/screens/UserSelectionScreen';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Define the param list for the stack navigator
type RootStackParamList = {
  Main: undefined;
  ActivityDetail: { activityId: string };
  ParentDashboard: undefined;
  UserSelection: undefined;
  Onboarding: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

function TabBarIcon({ focused, color, size, name, iconType = 'Ionicons' }: any) {
  const Icon = iconType === 'Ionicons' ? Ionicons : MaterialCommunityIcons;
  return (
    <Animated.View
      style={{
        transform: [{ scale: focused ? 1.2 : 1 }],
      }}
    >
      <Icon name={name} size={size} color={color} />
    </Animated.View>
  );
}

function TabBarButton({ route, focused, onPress }: any) {
  const icons: Record<string, { name: string; type: 'Ionicons' | 'MaterialCommunityIcons' }> = {
    Home: { name: focused ? 'home' : 'home-outline', type: 'Ionicons' },
    LearningPaths: { name: focused ? 'book' : 'book-outline', type: 'Ionicons' },
    Activities: { name: focused ? 'grid' : 'grid-outline', type: 'Ionicons' },
    Profile: { name: focused ? 'person' : 'person-outline', type: 'Ionicons' },
  };

  const icon = icons[route.name] || icons.Home;
  const colors = [theme.colors.primary[500], theme.colors.purple[500], theme.colors.accent[500]];

  return (
    <Animated.View
      style={[
        styles.tabButton,
        focused && styles.tabButtonActive,
      ]}
    >
      <TabBarIcon
        focused={focused}
        color={focused ? theme.colors.primary[500] : theme.colors.textMuted}
        size={28}
        name={icon.name}
        iconType={icon.type}
      />
    </Animated.View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary[500],
        tabBarInactiveTintColor: theme.colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabBarItem,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarButton: TabBarButton,
        }}
      />
      <Tab.Screen
        name="LearningPaths"
        component={LearningPathsScreen}
        options={{
          tabBarButton: TabBarButton,
        }}
      />
      <Tab.Screen
        name="Activities"
        component={ActivitiesScreen}
        options={{
          tabBarButton: TabBarButton,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarButton: TabBarButton,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { state } = useApp();

  if (state.isOnboarding || !state.hasCompletedSetup) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="UserSelection" component={UserSelectionScreen} />
      </Stack.Navigator>
    );
  }

  if (!state.currentUser) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="UserSelection" component={UserSelectionScreen} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="ActivityDetail" component={ActivityDetailScreen} />
      <Stack.Screen name="ParentDashboard" component={ParentDashboardScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: theme.colors.surface,
    borderTopWidth: 0,
    paddingBottom: 12,
    paddingTop: 8,
    ...theme.shadows.lg,
  },
  tabBarItem: {
    paddingVertical: 4,
  },
  tabButton: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: theme.borderRadius.full,
  },
  tabButtonActive: {
    backgroundColor: theme.colors.primary[50],
  },
});