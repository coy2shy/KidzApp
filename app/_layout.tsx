// app/_layout.tsx
import React, { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AppProvider, useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';

function RootNavigator() {
  const { state, hydrated } = useApp();
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    if (!hydrated) return;

    const segment = segments[0];
    const onOnboarding = segment === 'onboarding';
    const onUserSelection = segment === 'user-selection';

    if (state.users.length === 0) {
      if (state.isOnboarding && !onOnboarding) {
        router.replace('/onboarding');
      } else if (!state.isOnboarding && !onUserSelection) {
        router.replace('/user-selection');
      }
    } else if (!state.currentUser) {
      if (!onUserSelection) {
        router.replace('/user-selection');
      }
    } else if (onOnboarding || (onUserSelection && !state.isOnboarding)) {
      // User has a profile selected and is on onboarding or user-selection -> go to tabs
      // This handles both onboarding completion and new profile creation
      router.replace('/(tabs)');
    }
  }, [hydrated, state.users.length, state.currentUser, state.isOnboarding, segments, router]);

  if (!hydrated) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="onboarding" options={{ headerShown: false }} />
      <Stack.Screen name="user-selection" options={{ headerShown: false }} />
      <Stack.Screen name="activity-detail/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="parent-dashboard/index" options={{ headerShown: false }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
