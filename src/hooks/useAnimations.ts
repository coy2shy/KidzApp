// src/hooks/useAnimations.ts
import { useRef, useCallback, useEffect } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  Easing,
  interpolate,
  SharedValue,
} from 'react-native-reanimated';
import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Spring animation hook
export function useSpringAnimation(initialValue = 0, config?: { damping?: number; stiffness?: number; mass?: number }) {
  const anim = useSharedValue(initialValue);

  const start = useCallback((toValue: number, callback?: () => void) => {
    anim.value = withSpring(toValue, {
      damping: config?.damping ?? 15,
      stiffness: config?.stiffness ?? 150,
      mass: config?.mass ?? 1,
    }, callback);
  }, [anim, config]);

  const stop = useCallback(() => {
    anim.value = anim.value;
  }, [anim]);

  const setValue = useCallback((value: number) => {
    anim.value = value;
  }, [anim]);

  return { anim, start, stop, setValue };
}

// Timing animation hook
export function useTimingAnimation(initialValue = 0, duration = 300, easing = Easing.out(Easing.cubic)) {
  const anim = useSharedValue(initialValue);

  const start = useCallback((toValue: number, customDuration?: number, customEasing?: typeof easing, callback?: () => void) => {
    anim.value = withTiming(toValue, {
      duration: customDuration ?? duration,
      easing: customEasing ?? easing,
    }, callback);
  }, [anim, duration, easing]);

  const stop = useCallback(() => {
    anim.value = anim.value;
  }, [anim]);

  const setValue = useCallback((value: number) => {
    anim.value = value;
  }, [anim]);

  return { anim, start, stop, setValue };
}

// Loop animation hook
export function useLoopAnimation(initialValue = 0, toValue = 1, duration = 1000, easing = Easing.linear) {
  const anim = useSharedValue(initialValue);
  const isRunning = useRef(false);

  const start = useCallback(() => {
    if (isRunning.current) return;
    isRunning.current = true;

    const loop = () => {
      anim.value = withTiming(toValue, { duration, easing }, (finished) => {
        if (finished && isRunning.current) {
          anim.value = withTiming(initialValue, { duration: 0 }, () => {
            loop();
          });
        }
      });
    };

    loop();
  }, [anim, initialValue, toValue, duration, easing]);

  const stop = useCallback(() => {
    isRunning.current = false;
    anim.value = anim.value;
  }, [anim]);

  return { anim, start, stop };
}

// Staggered animations for lists
export function useStaggeredLoop(count: number, baseDelay = 100, duration = 400) {
  const animations: SharedValue<number>[] = [];

  for (let i = 0; i < count; i++) {
    animations.push(useSharedValue(0));
  }

  const start = useCallback((staggerDelay = baseDelay) => {
    animations.forEach((anim, index) => {
      anim.value = withDelay(index * staggerDelay, withTiming(1, { duration, easing: Easing.out(Easing.back(1.2)) }));
    });
  }, [animations, baseDelay, duration]);

  const stop = useCallback(() => {
    animations.forEach(anim => { anim.value = anim.value; });
  }, [animations]);

  const reset = useCallback(() => {
    animations.forEach(anim => { anim.value = 0; });
  }, [animations]);

  return { animations, start, stop, reset };
}

// Scale on press (Reanimated 3 version)
export function useScaleOnPress(scale = 0.95) {
  const anim = useSharedValue(1);

  const onPressIn = useCallback(() => {
    anim.value = withSpring(scale, { damping: 20, stiffness: 300 });
  }, [anim, scale]);

  const onPressOut = useCallback(() => {
    anim.value = withSpring(1, { damping: 15, stiffness: 150 });
  }, [anim]);

  const onLongPress = useCallback(() => {
    anim.value = withSpring(scale * 1.05, { damping: 10, stiffness: 100 });
  }, [anim, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: anim.value }],
  }));

  return { anim, onPressIn, onPressOut, onLongPress, animatedStyle };
}

// Fade in animation
export function useFadeIn(duration = 300, delay = 0) {
  const anim = useSharedValue(0);

  const start = useCallback(() => {
    anim.value = withDelay(delay, withTiming(1, { duration, easing: Easing.out(Easing.cubic) }));
  }, [anim, duration, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: anim.value,
  }));

  return { anim, start, animatedStyle };
}

// Slide up animation
export function useSlideUp(duration = 400, delay = 0, distance = 50) {
  const anim = useSharedValue(distance);

  const start = useCallback(() => {
    anim.value = withDelay(delay, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
  }, [anim, duration, delay, distance]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: anim.value }],
    opacity: interpolate(anim.value, [distance, 0], [0, 1]),
  }));

  return { anim, start, animatedStyle };
}

// Shake animation
export function useShake(duration = 500) {
  const anim = useSharedValue(0);

  const shake = useCallback(() => {
    anim.value = withTiming(0, { duration: 0 });
    anim.value = withTiming(10, { duration: 50 });
    anim.value = withTiming(-10, { duration: 50 });
    anim.value = withTiming(10, { duration: 50 });
    anim.value = withTiming(-10, { duration: 50 });
    anim.value = withTiming(0, { duration: 50 });
  }, [anim]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: anim.value }],
  }));

  return { anim, shake, animatedStyle };
}

// Pulse animation
export function usePulse(minScale = 1, maxScale = 1.1, duration = 1000) {
  const anim = useSharedValue(minScale);
  const isRunning = useRef(false);

  const start = useCallback(() => {
    if (isRunning.current) return;
    isRunning.current = true;

    const loop = () => {
      anim.value = withTiming(maxScale, { duration: duration / 2, easing: Easing.inOut(Easing.cubic) }, (finished) => {
        if (finished && isRunning.current) {
          anim.value = withTiming(minScale, { duration: duration / 2, easing: Easing.inOut(Easing.cubic) }, (f2) => {
            if (f2 && isRunning.current) {
              loop();
            }
          });
        }
      });
    };

    loop();
  }, [anim, minScale, maxScale, duration]);

  const stop = useCallback(() => {
    isRunning.current = false;
    anim.value = anim.value;
    anim.value = minScale;
  }, [anim, minScale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: anim.value }],
  }));

  return { anim, start, stop, animatedStyle };
}

// Bounce in animation
export function useBounceIn(duration = 600, delay = 0) {
  const scaleAnim = useSharedValue(0);
  const opacityAnim = useSharedValue(0);

  const start = useCallback(() => {
    scaleAnim.value = withDelay(delay, withSpring(1, { damping: 12, stiffness: 150 }));
    opacityAnim.value = withDelay(delay, withTiming(1, { duration: 200 }));
  }, [scaleAnim, opacityAnim, duration, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scaleAnim.value }],
    opacity: opacityAnim.value,
  }));

  return { scaleAnim, opacityAnim, start, animatedStyle };
}

// Parallax effect
export function useParallax(maxOffset = 20) {
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  const animate = useCallback((deltaX: number, deltaY: number) => {
    x.value = withSpring(Math.max(-maxOffset, Math.min(maxOffset, deltaX)), { damping: 20, stiffness: 100 });
    y.value = withSpring(Math.max(-maxOffset, Math.min(maxOffset, deltaY)), { damping: 20, stiffness: 100 });
  }, [x, y, maxOffset]);

  const reset = useCallback(() => {
    x.value = withSpring(0, { damping: 20, stiffness: 100 });
    y.value = withSpring(0, { damping: 20, stiffness: 100 });
  }, [x, y]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  return { x, y, animate, reset, animatedStyle };
}

// Confetti explosion
export function useConfetti() {
  const particlesRef = useRef<
    Array<{ x: SharedValue<number>; y: SharedValue<number>; rotation: SharedValue<number>; opacity: SharedValue<number> }> | null
  >(null);

  if (!particlesRef.current) {
    particlesRef.current = Array.from({ length: 50 }, () => ({
      x: useSharedValue(0),
      y: useSharedValue(0),
      rotation: useSharedValue(0),
      opacity: useSharedValue(1),
    }));
  }

  const particles = particlesRef.current;

  const explode = useCallback((centerX: number, centerY: number) => {
    particles.forEach((p, i) => {
      const angle = (Math.PI * 2 * i) / particles.length;
      const distance = 100 + Math.random() * 100;
      const targetX = centerX + Math.cos(angle) * distance;
      const targetY = centerY + Math.sin(angle) * distance;
      const targetRotation = Math.random() * 720 - 360;

      p.x.value = centerX;
      p.y.value = centerY;
      p.rotation.value = 0;
      p.opacity.value = 1;

      p.x.value = withTiming(targetX, { duration: 800, easing: Easing.out(Easing.cubic) });
      p.y.value = withTiming(targetY, { duration: 800, easing: Easing.out(Easing.cubic) });
      p.rotation.value = withTiming(targetRotation, { duration: 800 });
      p.opacity.value = withDelay(200, withTiming(0, { duration: 600 }));
    });
  }, [particles]);

  return { particles, explode };
}

// Composite hook for easy access to all animations
export function useAnimations() {
  return {
    scaleOnPress: useScaleOnPress(),
    bounceIn: useBounceIn(),
    fadeIn: useFadeIn(),
    slideUp: useSlideUp(),
    shake: useShake(),
    pulse: usePulse(),
    loop: useLoopAnimation(),
    staggered: useStaggeredLoop(10, 100, 400),
    parallax: useParallax(),
    confetti: useConfetti(),
  };
}

// Alias for backwards compatibility
export const useStaggeredAnimations = useStaggeredLoop;