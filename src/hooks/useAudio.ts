// src/hooks/useAudio.ts
import { useCallback, useEffect } from 'react';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/context/AppContext';

const soundCache = new Map<string, AudioPlayer>();

export function useAudio() {
  const { state } = useApp();
  const soundEnabled = state.currentUser?.settings.soundEnabled ?? true;
  const musicEnabled = state.currentUser?.settings.musicEnabled ?? true;

  useEffect(() => {
    setAudioModeAsync({
      allowsRecording: false,
      shouldPlayInBackground: true,
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      shouldRouteThroughEarpiece: false,
    }).catch(() => {});
  }, []);

  const loadSound = useCallback(async (uri: string): Promise<AudioPlayer | null> => {
    if (!soundEnabled) return null;

    if (soundCache.has(uri)) {
      return soundCache.get(uri)!;
    }

    try {
      const player = createAudioPlayer({ uri });
      soundCache.set(uri, player);
      return player;
    } catch (error) {
      console.warn('Failed to load sound:', uri, error);
      return null;
    }
  }, [soundEnabled]);

  const playSound = useCallback(async (uri: string, volume = 1.0) => {
    if (!soundEnabled) return;

    const player = await loadSound(uri);
    if (player) {
      try {
        player.volume = volume;
        await player.seekTo(0);
        player.play();
      } catch (error) {
        console.warn('Failed to play sound:', error);
      }
    }
  }, [soundEnabled, loadSound]);

  const playMusic = useCallback(async (uri: string, volume = 0.3) => {
    if (!musicEnabled) return;

    const player = await loadSound(uri);
    if (player) {
      try {
        player.loop = true;
        player.volume = volume;
        player.play();
      } catch (error) {
        console.warn('Failed to play music:', error);
      }
    }
  }, [musicEnabled, loadSound]);

  const stopMusic = useCallback(async (uri: string) => {
    const player = soundCache.get(uri);
    if (player) {
      try {
        player.pause();
      } catch (error) {
        console.warn('Failed to stop music:', error);
      }
    }
  }, []);

  const stopAllSounds = useCallback(async () => {
    for (const player of soundCache.values()) {
      try {
        player.pause();
      } catch {}
    }
  }, []);

  const unloadSound = useCallback(async (uri: string) => {
    const player = soundCache.get(uri);
    if (player) {
      try {
        player.pause();
        player.remove();
      } catch {}
      soundCache.delete(uri);
    }
  }, []);

  const preloadSounds = useCallback(async (uris: string[]) => {
    await Promise.all(uris.map(uri => loadSound(uri)));
  }, [loadSound]);

  return {
    playSound,
    playMusic,
    stopMusic,
    stopAllSounds,
    unloadSound,
    preloadSounds,
    loadSound,
    soundEnabled,
    musicEnabled,
  };
}

export function useHaptics() {
  const { state } = useApp();
  const hapticsEnabled = state.currentUser?.settings.hapticsEnabled ?? true;

  const trigger = useCallback(async (type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error' = 'light') => {
    if (!hapticsEnabled) return;

    try {
      switch (type) {
        case 'light':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          break;
        case 'medium':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'heavy':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          break;
        case 'success':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
        case 'warning':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          break;
        case 'error':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          break;
      }
    } catch {}
  }, [hapticsEnabled]);

  const selection = useCallback(async () => {
    if (!hapticsEnabled) return;

    try {
      await Haptics.selectionAsync();
    } catch {}
  }, [hapticsEnabled]);

  return { trigger, selection };
}
