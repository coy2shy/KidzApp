// app/_layout.tsx
import React from 'react';
import { Stack } from 'expo-router';
import { AppProvider } from '@/context/AppContext';

export default function RootLayout() {
  return (
    <AppProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="activity-detail" options={{ headerShown: false }} />
        <Stack.Screen name="parent-dashboard" options={{ headerShown: false }} />
      </Stack>
    </AppProvider>
  );
}