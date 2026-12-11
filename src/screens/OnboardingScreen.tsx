// src/screens/OnboardingScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withTiming, withSpring, Easing, interpolate } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useStaggeredAnimations, useBounceIn, useFadeIn } from '@/hooks/useAnimations';
import { Star } from '@/components/Star';
import { Cloud } from '@/components/Cloud';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OnboardingSlide {
  id: number;
  title: string;
  subtitle: string;
  illustration: string;
  gradient: string[];
  color: string;
}

const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 1,
    title: 'Welcome to KidzMVP Learning! 🌟',
    subtitle: 'Where every child discovers the joy of learning through play',
    illustration: '🎓',
    gradient: theme.gradients.rainbow,
    color: theme.colors.primary[500],
  },
  {
    id: 2,
    title: 'Personalized Learning Paths 📚',
    subtitle: 'Adaptive activities that grow with your child from Pre-K to Grade 5',
    illustration: '📖',
    gradient: theme.gradients.ocean,
    color: theme.colors.primary[500],
  },
  {
    id: 3,
    title: 'Works Completely Offline 📴',
    subtitle: 'No internet? No problem! All content available anytime, anywhere',
    illustration: '🚀',
    gradient: theme.gradients.forest,
    color: theme.colors.success[500],
  },
  {
    id: 4,
    title: 'Safe & Ad-Free Environment 🛡️',
    subtitle: 'COPPA compliant, zero ads, zero tracking - just pure learning fun',
    illustration: '🛡️',
    gradient: theme.gradients.magical,
    color: theme.colors.purple[500],
  },
  {
    id: 5,
    title: 'Track Progress & Celebrate Wins 🏆',
    subtitle: 'Earn stars, unlock badges, and watch confidence soar',
    illustration: '🏆',
    gradient: theme.gradients.sunset,
    color: theme.colors.secondary[500],
  },
];

export default function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  const fadeAnim = useSharedValue(1);
  const scaleAnim = useSharedValue(1);

  const { start: startStagger } = useStaggeredAnimations(5, 80, 400);
  const { start: startBounce } = useBounceIn(600, 200);

  const illustrationFadeIn = useFadeIn(500, 100);
  const titleFadeIn = useFadeIn(500, 200);
  const subtitleFadeIn = useFadeIn(500, 350);

  useEffect(() => {
    startStagger();
    startBounce();
  }, []);

  const nextSlide = () => {
    if (isTransitioning) return;
    
    if (currentSlide < ONBOARDING_SLIDES.length - 1) {
      setIsTransitioning(true);
      fadeAnim.value = withTiming(0, { duration: 200, easing: Easing.in(Easing.cubic) }, () => {
        scaleAnim.value = withSpring(0.95, { damping: 15, stiffness: 150 });
        scheduleOnRN(setCurrentSlide, currentSlide + 1);
        fadeAnim.value = withTiming(1, { duration: 300, easing: Easing.out(Easing.cubic) });
        scaleAnim.value = withSpring(1, { damping: 15, stiffness: 150 });
        scheduleOnRN(setIsTransitioning, false);
      });
    } else {
      completeOnboarding();
    }
  };

  const prevSlide = () => {
    if (isTransitioning || currentSlide === 0) return;
    
    setIsTransitioning(true);
    fadeAnim.value = withTiming(0, { duration: 200 }, () => {
      scheduleOnRN(setCurrentSlide, currentSlide - 1);
      fadeAnim.value = withTiming(1, { duration: 300 });
      scheduleOnRN(setIsTransitioning, false);
    });
  };

  const slide = ONBOARDING_SLIDES[currentSlide];
  const progress = (currentSlide + 1) / ONBOARDING_SLIDES.length;

  const slideStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [
      { scale: scaleAnim.value },
      { translateY: interpolate(fadeAnim.value, [0, 1], [30, 0]) },
    ],
  }));

  const progressWidth = useAnimatedStyle(() => ({
    width: `${progress * 100}%`,
  }));

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <View style={styles.background}>
        <Cloud style={{ top: 60, left: -80, opacity: 0.4 }} size="large" speed={40000} />
        <Cloud style={{ top: 150, right: -100, opacity: 0.3 }} size="medium" speed={50000} />
        <Cloud style={{ top: 280, left: -60, opacity: 0.5 }} size="small" speed={35000} />
        <Cloud style={{ top: 400, right: -80, opacity: 0.3 }} size="large" speed={45000} />
        <Cloud style={{ bottom: 100, left: -40, opacity: 0.4 }} size="medium" speed={40000} />
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <Animated.View style={[styles.progressFill, progressWidth]} />
        </View>
        <View style={styles.progressDots}>
          {ONBOARDING_SLIDES.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index <= currentSlide && styles.progressDotActive,
              ]}
            />
          ))}
        </View>
      </View>

      {/* Main Content */}
      <Animated.View style={[styles.slideContainer, slideStyle]}>
        <LinearGradient
          colors={slide.gradient as unknown as readonly [string, string, ...string[]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.slideGradient}
        >
          {/* Illustration */}
          <View style={styles.illustrationWrapper}>
            <Animated.Text
              style={[
                styles.illustration,
                { color: slide.color },
                illustrationFadeIn.animatedStyle,
              ]}
            >
              {slide.illustration}
            </Animated.Text>
            
            {/* Floating stars around illustration */}
            <Star style={{ top: 20, right: 30 }} size={20} delay={300} />
            <Star style={{ top: 80, left: 20 }} size={16} delay={500} />
            <Star style={{ bottom: 40, right: 20 }} size={18} delay={700} />
            <Star style={{ bottom: 100, left: 30 }} size={14} delay={900} />
          </View>

          {/* Text Content */}
          <View style={styles.textWrapper}>
            <Animated.Text
              style={[styles.title, titleFadeIn.animatedStyle]}
            >
              {slide.title}
            </Animated.Text>
            <Animated.Text
              style={[styles.subtitle, subtitleFadeIn.animatedStyle]}
            >
              {slide.subtitle}
            </Animated.Text>
          </View>

          {/* Navigation */}
          <View style={styles.navWrapper}>
            {currentSlide > 0 && (
              <TouchableOpacity
                onPress={prevSlide}
                style={styles.navButtonBack}
                disabled={isTransitioning}
                accessibilityRole="button"
                accessibilityLabel="Back"
                accessibilityHint="Double tap to go to previous slide"
              >
                <Text style={styles.navButtonBackText}>← Back</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={nextSlide}
              style={[
                styles.navButtonNext,
                { backgroundColor: slide.color },
              ]}
              disabled={isTransitioning}
              activeOpacity={0.9}
              accessibilityRole="button"
              accessibilityLabel={currentSlide === ONBOARDING_SLIDES.length - 1 ? "Let's Start" : 'Next'}
              accessibilityHint={currentSlide === ONBOARDING_SLIDES.length - 1 ? "Double tap to finish onboarding and create profile" : 'Double tap to go to next slide'}
            >
              <Text style={styles.navButtonNextText}>
                {currentSlide === ONBOARDING_SLIDES.length - 1 ? "Let's Start! 🚀" : 'Next →'}
              </Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* Skip Button */}
      <TouchableOpacity
        onPress={() => completeOnboarding()}
        style={styles.skipButton}
        accessibilityRole="button"
        accessibilityLabel="Skip onboarding"
        accessibilityHint="Double tap to skip onboarding and create profile directly"
      >
        <Text style={styles.skipText}>Skip for now</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  background: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  progressContainer: {
    position: 'absolute',
    top: 50,
    left: theme.spacing[5],
    right: theme.spacing[5],
    zIndex: 10,
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing[2],
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    ...theme.shadows.glow,
  },
  progressDots: {
    flexDirection: 'row',
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  progressDotActive: {
    backgroundColor: theme.colors.surface,
    width: 24,
    ...theme.shadows.glow,
  },
  slideContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing[6],
    paddingTop: 100,
  },
  slideGradient: {
    width: '100%',
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[8],
    paddingTop: theme.spacing[10],
    paddingBottom: theme.spacing[10],
    alignItems: 'center',
    ...theme.shadows['3d-strong'],
    maxWidth: 400,
  },
  illustrationWrapper: {
    position: 'relative',
    marginBottom: theme.spacing[6],
  },
  illustration: {
    fontSize: 100,
    includeFontPadding: false,
    lineHeight: 100,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 8,
  },
  textWrapper: {
    alignItems: 'center',
    marginBottom: theme.spacing[8],
  },
  title: {
    ...globalStyles.textHeadline,
    color: theme.colors.surface,
    fontSize: 30,
    textAlign: 'center',
    lineHeight: 38,
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    ...globalStyles.textBodyLarge,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    marginTop: theme.spacing[3],
    lineHeight: 24,
    fontWeight: theme.typography.fontWeights.medium,
    maxWidth: 320,
  },
  navWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 360,
    paddingHorizontal: theme.spacing[2],
  },
  navButtonBack: {
    paddingVertical: theme.spacing[3],
    paddingHorizontal: theme.spacing[5],
    borderRadius: theme.borderRadius.full,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.4)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  navButtonBackText: {
    ...globalStyles.textButton,
    color: theme.colors.surface,
    fontSize: 15,
  },
  navButtonNext: {
    flex: 1,
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[6],
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
    minWidth: 160,
  },
  navButtonNextText: {
    ...globalStyles.textButton,
    fontSize: 17,
    fontWeight: theme.typography.fontWeights.bold,
  },
  skipButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    paddingVertical: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
  },
  skipText: {
    ...globalStyles.textCaption,
    color: 'rgba(255,255,255,0.7)',
    textDecorationLine: 'underline',
  },
});