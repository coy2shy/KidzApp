// src/components/ParentGate.tsx
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';

const HOLD_DURATION_MS = 2000;

export function ParentGate({ onUnlock, onCancel }: { onUnlock: () => void; onCancel: () => void }) {
  const [progress] = useState(() => new Animated.Value(0));
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    return () => {
      animationRef.current?.stop();
    };
  }, []);

  const handlePressIn = () => {
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_DURATION_MS,
      useNativeDriver: false,
    });
    animationRef.current = animation;
    animation.start(({ finished }) => {
      if (finished) {
        onUnlock();
      }
    });
  };

  const handlePressOut = () => {
    animationRef.current?.stop();
    animationRef.current = null;
    progress.setValue(0);
  };

  const width = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔒</Text>
      <Text style={styles.title}>For Grown-Ups</Text>
      <Text style={styles.subtitle}>This area is for parents and guardians.</Text>
      <Text style={styles.instruction}>Press and hold the button for 2 seconds to continue.</Text>

      <TouchableOpacity
        activeOpacity={0.9}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={styles.holdButton}
      >
        <Animated.View style={[styles.holdProgress, { width }]} />
        <Text style={styles.holdButtonText}>Hold to Continue</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
        <Text style={styles.cancelText}>Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: theme.spacing[6],
  },
  icon: {
    fontSize: 64,
    marginBottom: theme.spacing[4],
  },
  title: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 26,
    textAlign: 'center',
  },
  subtitle: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing[2],
  },
  instruction: {
    ...globalStyles.textCaption,
    color: theme.colors.textMuted,
    textAlign: 'center',
    marginTop: theme.spacing[2],
    marginBottom: theme.spacing[8],
  },
  holdButton: {
    width: '80%',
    maxWidth: 320,
    height: 60,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  holdProgress: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary[500],
    opacity: 0.35,
  },
  holdButtonText: {
    ...globalStyles.textButton,
    color: theme.colors.primary[600],
    fontWeight: theme.typography.fontWeights.bold,
  },
  cancelButton: {
    marginTop: theme.spacing[6],
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[6],
  },
  cancelText: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    fontWeight: theme.typography.fontWeights.semibold,
  },
});
