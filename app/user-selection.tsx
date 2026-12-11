// app/user-selection.tsx
import React from 'react';
import { useRouter } from 'expo-router';
import UserSelectionScreen from '@/screens/UserSelectionScreen';

export default function UserSelectionRoute() {
  const router = useRouter();

  return (
    <UserSelectionScreen
      navigation={{
        reset: () => router.replace('/(tabs)'),
      }}
    />
  );
}
