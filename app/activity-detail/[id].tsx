// app/activity-detail/[id].tsx
import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import ActivityDetailScreen from '@/screens/ActivityDetailScreen';

export default function ActivityDetail() {
  const { id } = useLocalSearchParams();
  return <ActivityDetailScreen route={{ params: { activityId: id as string } }} />;
}