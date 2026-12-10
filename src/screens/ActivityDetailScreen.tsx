// src/screens/ActivityDetailScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
  interpolate,
  SharedValue,
} from 'react-native-reanimated';
import { useApp } from '@/context/AppContext';
import { theme } from '@/styles/theme';
import { globalStyles } from '@/styles/global';
import { useBounceIn, useConfetti } from '@/hooks/useAnimations';
import { useAudio } from '@/hooks/useAudio';
import { Star } from '@/components/Star';
import { Cloud } from '@/components/Cloud';
import { Activity, ActivityContent } from '@/types';
import { router } from 'expo-router';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Confetti Particle Component
interface ConfettiParticleProps {
  particle: {
    x: SharedValue<number>;
    y: SharedValue<number>;
    rotation: SharedValue<number>;
    opacity: SharedValue<number>;
  };
}

const ConfettiParticle: React.FC<ConfettiParticleProps> = ({ particle }) => {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: particle.x.value },
      { translateY: particle.y.value },
      { rotate: `${interpolate(particle.rotation.value, [0, 720], [0, 360])}deg` },
    ],
    opacity: particle.opacity.value,
  }));

  return (
    <Animated.View style={[styles.confetti, animatedStyle]}>
      <Text style={{ fontSize: 16 }}>🎊</Text>
    </Animated.View>
  );
};

// Mock activity data
const ACTIVITY_DATA: Record<string, Activity> = {
  'abc-trace': {
    id: 'abc-trace',
    title: 'Letter Tracing',
    description: 'Trace letters A-Z with fun animations and learn their sounds',
    category: 'abc',
    grade: 'prek',
    difficulty: 'easy',
    estimatedMinutes: 5,
    icon: '✏️',
    color: theme.colors.primary[500],
    gradient: theme.gradients.primary,
    content: {
      type: 'trace',
      data: {
        letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
        currentIndex: 0,
        showGuide: true,
        strokeColor: theme.colors.primary[500],
        strokeWidth: 4,
      },
      instructions: 'Trace each letter with your finger. Follow the guide arrows!',
      audioInstructions: 'Trace each letter with your finger. Follow the guide arrows!',
    },
    rewards: { stars: 3, coins: 10, badge: 'abc-tracer' },
  },
  'count-1-10': {
    id: 'count-1-10',
    title: 'Count 1-10',
    description: 'Count colorful objects and match them to the correct number',
    category: 'math',
    grade: 'prek',
    difficulty: 'easy',
    estimatedMinutes: 7,
    icon: '🔢',
    color: theme.colors.success[500],
    gradient: theme.gradients.success as string[],
    content: {
      type: 'count',
      data: {
        questions: [
          { objects: '🍎🍎🍎', answer: 3, options: [1, 2, 3, 4] },
          { objects: '🚗🚗🚗🚗🚗', answer: 5, options: [3, 4, 5, 6] },
          { objects: '⭐⭐⭐⭐⭐⭐⭐', answer: 7, options: [5, 6, 7, 8] },
          { objects: '🐶🐶', answer: 2, options: [1, 2, 3, 4] },
          { objects: '🌈🌈🌈🌈🌈🌈🌈🌈', answer: 8, options: [6, 7, 8, 9] },
        ],
      },
      instructions: 'Count the objects and tap the correct number!',
      audioInstructions: 'Count the objects and tap the correct number!',
    },
    rewards: { stars: 3, coins: 15, badge: 'counter' },
  },
  'phonics-match': {
    id: 'phonics-match',
    title: 'Sound Match',
    description: 'Listen to letter sounds and match them to pictures',
    category: 'reading',
    grade: 'k',
    difficulty: 'easy',
    estimatedMinutes: 8,
    icon: '🔊',
    color: theme.colors.accent[500],
    gradient: theme.gradients.accent as string[],
    content: {
      type: 'match',
      data: {
        pairs: [
          { sound: '/a/', image: '🍎', word: 'Apple' },
          { sound: '/b/', image: '🚗', word: 'Ball' },
          { sound: '/c/', image: '🐱', word: 'Cat' },
          { sound: '/d/', image: '🐶', word: 'Dog' },
        ],
      },
      instructions: 'Listen to the sound and find the matching picture!',
      audioInstructions: 'Listen to the sound and find the matching picture!',
    },
    rewards: { stars: 4, coins: 20, badge: 'phonics-pro' },
  },
  'abc-match': {
    id: 'abc-match', title: 'Letter Match', description: 'Match uppercase and lowercase letters', category: 'abc', grade: 'prek', difficulty: 'easy', estimatedMinutes: 6, icon: '🔤', color: theme.colors.primary[500], gradient: theme.gradients.primary,
    content: { type: 'match', data: { pairs: [
      { sound: 'A', image: 'a', word: 'a' }, { sound: 'B', image: 'b', word: 'b' }, { sound: 'C', image: 'c', word: 'c' }, { sound: 'D', image: 'd', word: 'd' },
    ] }, instructions: 'Match the uppercase letter to its lowercase pair!' },
    rewards: { stars: 3, coins: 10 },
  },
  'phonics-sounds': {
    id: 'phonics-sounds', title: 'Phonics Sounds', description: 'Learn letter sounds with audio', category: 'abc', grade: 'k', difficulty: 'easy', estimatedMinutes: 8, icon: '🔊', color: theme.colors.primary[500], gradient: theme.gradients.primary,
    content: { type: 'match', data: { pairs: [
      { sound: '/a/', image: '🍎', word: 'Apple' }, { sound: '/m/', image: '🌙', word: 'Moon' }, { sound: '/s/', image: '☀️', word: 'Sun' }, { sound: '/f/', image: '🐸', word: 'Frog' },
    ] }, instructions: 'Listen to the sound and tap the matching picture!' },
    rewards: { stars: 4, coins: 15 },
  },
  'count-11-20': {
    id: 'count-11-20', title: 'Count 11-20', description: 'Continue counting to 20', category: 'math', grade: 'k', difficulty: 'medium', estimatedMinutes: 8, icon: '🔢', color: theme.colors.success[500], gradient: theme.gradients.success as string[],
    content: { type: 'count', data: { questions: [
      { objects: '⭐'.repeat(11), answer: 11, options: [10, 11, 12, 13] },
      { objects: '🍎'.repeat(14), answer: 14, options: [12, 14, 15, 16] },
      { objects: '🚗'.repeat(17), answer: 17, options: [15, 17, 18, 20] },
      { objects: '🐶'.repeat(20), answer: 20, options: [18, 19, 20, 21] },
    ] }, instructions: 'Count all the objects!' },
    rewards: { stars: 4, coins: 20 },
  },
  'addition-basics': {
    id: 'addition-basics', title: 'Basic Addition', description: 'Learn to add with visual aids', category: 'math', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 10, icon: '➕', color: theme.colors.success[500], gradient: theme.gradients.success as string[],
    content: { type: 'count', data: { questions: [
      { objects: '🍎🍎 + 🍎🍎🍎', answer: 5, options: [4, 5, 6, 7] },
      { objects: '⭐⭐⭐⭐ + ⭐⭐', answer: 6, options: [5, 6, 7, 8] },
      { objects: '🚗🚗 + 🚗🚗🚗🚗', answer: 6, options: [4, 6, 7, 9] },
      { objects: '🐶 + 🐶🐶🐶🐶🐶', answer: 6, options: [5, 6, 7, 8] },
    ] }, instructions: 'Add the two groups and tap the answer!' },
    rewards: { stars: 4, coins: 25 },
  },
  'shapes-geometry': {
    id: 'shapes-geometry', title: 'Shapes & Geometry', description: 'Identify and sort 2D and 3D shapes', category: 'math', grade: 'k', difficulty: 'easy', estimatedMinutes: 6, icon: '🔷', color: theme.colors.success[500], gradient: theme.gradients.success as string[],
    content: { type: 'match', data: { pairs: [
      { sound: 'circle', image: '🔴', word: 'Circle' }, { sound: 'square', image: '🟦', word: 'Square' }, { sound: 'triangle', image: '🔺', word: 'Triangle' }, { sound: 'star', image: '⭐', word: 'Star' },
    ] }, instructions: 'Find the shape that matches!' },
    rewards: { stars: 3, coins: 15 },
  },
  'sight-words': {
    id: 'sight-words', title: 'Sight Words', description: 'Practice common reading words', category: 'reading', grade: 'k', difficulty: 'easy', estimatedMinutes: 8, icon: '📖', color: theme.colors.accent[500], gradient: theme.gradients.accent as string[],
    content: { type: 'match', data: { pairs: [
      { sound: 'the', image: '🌞', word: 'the' }, { sound: 'and', image: '🐱', word: 'and' }, { sound: 'is', image: '✨', word: 'is' }, { sound: 'you', image: '👉', word: 'you' },
    ] }, instructions: 'Tap the picture word that matches!' },
    rewards: { stars: 4, coins: 20 },
  },
  'phonics-blends': {
    id: 'phonics-blends', title: 'Phonics Blends', description: 'Blend sounds to read words', category: 'reading', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 10, icon: '🔤', color: theme.colors.accent[500], gradient: theme.gradients.accent as string[],
    content: { type: 'trace', data: { letters: ['bl', 'cl', 'fl', 'gr', 'st'] }, instructions: 'Trace each blend and say it out loud!' },
    rewards: { stars: 5, coins: 30 },
  },
  'story-time': {
    id: 'story-time', title: 'Story Time', description: 'Read along with interactive stories', category: 'reading', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 12, icon: '📚', color: theme.colors.accent[500], gradient: theme.gradients.accent as string[],
    content: { type: 'match', data: { pairs: [
      { sound: 'cat', image: '🐱', word: 'Cat' }, { sound: 'dog', image: '🐶', word: 'Dog' }, { sound: 'bird', image: '🐦', word: 'Bird' }, { sound: 'fish', image: '🐠', word: 'Fish' },
    ] }, instructions: 'Help tell the story: tap the animal in each sentence!' },
    rewards: { stars: 5, coins: 35 },
  },
  'pattern-complete': {
    id: 'pattern-complete', title: 'Complete Patterns', description: 'Finish visual and number patterns', category: 'logic', grade: 'grade1', difficulty: 'medium', estimatedMinutes: 8, icon: '🧩', color: theme.colors.purple[500], gradient: theme.gradients.purple,
    content: { type: 'match', data: { pairs: [
      { sound: '🔴🟦', image: '🔴', word: 'Red circle' }, { sound: '⭐🌙', image: '⭐', word: 'Star' }, { sound: '🐶🐱', image: '🐶', word: 'Dog' }, { sound: '🍎🍌', image: '🍎', word: 'Apple' },
    ] }, instructions: 'What comes next in the pattern?' },
    rewards: { stars: 4, coins: 20 },
  },
  'memory-match': {
    id: 'memory-match', title: 'Memory Match', description: 'Flip cards to find matching pairs', category: 'logic', grade: 'prek', difficulty: 'easy', estimatedMinutes: 6, icon: '🧠', color: theme.colors.purple[500], gradient: theme.gradients.purple,
    content: { type: 'match', data: { pairs: [
      { sound: 'lion', image: '🦁', word: 'Lion' }, { sound: 'panda', image: '🐼', word: 'Panda' }, { sound: 'owl', image: '🦉', word: 'Owl' }, { sound: 'frog', image: '🐸', word: 'Frog' },
    ] }, instructions: 'Find the matching pair!' },
    rewards: { stars: 3, coins: 15 },
  },
  'sequence-order': {
    id: 'sequence-order', title: 'Sequence Order', description: 'Put events in the right order', category: 'logic', grade: 'grade2', difficulty: 'medium', estimatedMinutes: 9, icon: '📋', color: theme.colors.purple[500], gradient: theme.gradients.purple,
    content: { type: 'match', data: { pairs: [
      { sound: 'first', image: '🌱', word: 'Seed' }, { sound: 'grow', image: '🌿', word: 'Sprout' }, { sound: 'flower', image: '🌸', word: 'Flower' }, { sound: 'fruit', image: '🍎', word: 'Fruit' },
    ] }, instructions: 'Tap what happens next!' },
    rewards: { stars: 4, coins: 25 },
  },
  'drawing-fun': {
    id: 'drawing-fun', title: 'Drawing Fun', description: 'Create art with guided tutorials', category: 'creativity', grade: 'prek', difficulty: 'easy', estimatedMinutes: 10, icon: '🎨', color: theme.colors.secondary[500], gradient: theme.gradients.secondary,
    content: { type: 'trace', data: { letters: ['🎨', '✏️', '🖍️', '🖌️'] }, instructions: 'Trace along and create your art!' },
    rewards: { stars: 3, coins: 15 },
  },
  'music-maker': {
    id: 'music-maker', title: 'Music Maker', description: 'Compose simple melodies', category: 'creativity', grade: 'k', difficulty: 'easy', estimatedMinutes: 8, icon: '🎵', color: theme.colors.secondary[500], gradient: theme.gradients.secondary,
    content: { type: 'match', data: { pairs: [
      { sound: 'piano', image: '🎹', word: 'Piano' }, { sound: 'guitar', image: '🎸', word: 'Guitar' }, { sound: 'drum', image: '🥁', word: 'Drum' }, { sound: 'violin', image: '🎻', word: 'Violin' },
    ] }, instructions: 'Listen and find the instrument!' },
    rewards: { stars: 4, coins: 20 },
  },
  'animals-world': {
    id: 'animals-world', title: 'World Animals', description: 'Learn about animals from around the world', category: 'world', grade: 'grade1', difficulty: 'easy', estimatedMinutes: 10, icon: '🦁', color: theme.colors.info, gradient: ['#06B6D4', '#22D3EE'],
    content: { type: 'match', data: { pairs: [
      { sound: 'elephant', image: '🐘', word: 'Elephant' }, { sound: 'giraffe', image: '🦒', word: 'Giraffe' }, { sound: 'penguin', image: '🐧', word: 'Penguin' }, { sound: 'koala', image: '🐨', word: 'Koala' },
    ] }, instructions: 'Find each animal!' },
    rewards: { stars: 4, coins: 25 },
  },
  'shape-puzzle': {
    id: 'shape-puzzle', title: 'Shape Puzzles', description: 'Fit shapes into the right spots', category: 'logic', grade: 'prek', difficulty: 'medium', estimatedMinutes: 6, icon: '🧩', color: theme.colors.purple[500], gradient: theme.gradients.purple,
    content: { type: 'match', data: { pairs: [
      { sound: 'square', image: '🟪', word: 'Square' }, { sound: 'circle', image: '🟠', word: 'Circle' }, { sound: 'triangle', image: '🟢', word: 'Triangle' }, { sound: 'diamond', image: '🔷', word: 'Diamond' },
    ] }, instructions: 'Fit each shape into its matching spot!' },
    rewards: { stars: 3, coins: 15 },
  },
};

interface RootStackParamList {
  ActivityDetail: { activityId: string };
  [key: string]: any;
}

interface Props {
  route: { params: { activityId: string } };
}

export default function ActivityDetailScreen({ route }: Props) {
  const { state, updateCurrentUser } = useApp();
  const { playSound, playMusic, stopMusic } = useAudio();
  const activity = ACTIVITY_DATA[route.params.activityId] || ACTIVITY_DATA['abc-trace'];
  const user = state.currentUser;
  
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [starsEarned, setStarsEarned] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startTimeRef = useRef(Date.now());
  const completedRef = useRef(false);
  
  const fadeAnim = useSharedValue(0);
  const slideAnim = useSharedValue(30);
  const celebrationScale = useSharedValue(0);
  const progressAnim = useSharedValue(0);

  const { start: startBounce } = useBounceIn(600, 200);
  const { particles, explode } = useConfetti();

  React.useEffect(() => {
    fadeAnim.value = withDelay(100, withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) }));
    slideAnim.value = withDelay(100, withTiming(0, { duration: 600, easing: Easing.out(Easing.cubic) }));
    startBounce();
    
    playSound('intro');
    playMusic('background-music');
    
    if (activity.content.audioInstructions) {
      speak(activity.content.audioInstructions);
    }
  }, []);

  React.useEffect(() => {
    return () => {
      stopMusic('background-music');
    };
  }, []);

  React.useEffect(() => {
    progressAnim.value = withTiming(Math.min(1, (currentStep + 1) / getTotalSteps(activity)), { duration: 400, easing: Easing.out(Easing.cubic) });
  }, [currentStep, activity]);

  React.useEffect(() => {
    if (showCelebration) {
      celebrationScale.value = withSpring(1, { damping: 12, stiffness: 150 });
    } else {
      celebrationScale.value = withTiming(0, { duration: 200 });
    }
  }, [showCelebration]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }));

  const celebrationStyle = useAnimatedStyle(() => ({
    transform: [{ scale: celebrationScale.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${interpolate(progressAnim.value, [0, 1], [0, 100])}%`,
  }));

  const handleAnswer = (correct: boolean) => {
    if (completedRef.current) return;

    if (correct) {
      playSound('correct');
      setScore(s => s + 10);
      triggerHaptic('success');
    } else {
      playSound('wrong');
      triggerHaptic('error');
    }

    const nextStep = currentStep + 1;
    if (nextStep >= getTotalSteps(activity)) {
      completeActivity();
    } else {
      setCurrentStep(nextStep);
      if (activity.content.audioInstructions) {
        speak(activity.content.audioInstructions);
      }
    }
  };

  const completeActivity = () => {
    if (completedRef.current) return;
    completedRef.current = true;

    const earnedStars = calculateStars(score, activity);
    setStarsEarned(earnedStars);
    setIsComplete(true);
    setShowCelebration(true);
    setElapsedMs(Date.now() - startTimeRef.current);
    explode(SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2);
    playSound('celebration');
    triggerHaptic('success');
    
    saveProgress(earnedStars);
  };

  const saveProgress = async (earnedStars: number) => {
    const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000 / 60);
    
    if (user) {
      // Would save to database
    }
  };

  function getTotalSteps(act: Activity) {
    if (act.content.type === 'trace') return act.content.data.letters?.length || 1;
    if (act.content.type === 'count') return act.content.data.questions?.length || 1;
    if (act.content.type === 'match') return act.content.data.pairs?.length || 1;
    return 1;
  }

  const calculateStars = (finalScore: number, act: Activity) => {
    const maxScore = getTotalSteps(act) * 10;
    const percentage = finalScore / maxScore;
    if (percentage >= 0.9) return act.rewards.stars;
    if (percentage >= 0.7) return act.rewards.stars - 1;
    if (percentage >= 0.5) return Math.max(1, act.rewards.stars - 2);
    return 1;
  };

  const renderActivityContent = () => {
    switch (activity.content.type) {
      case 'trace':
        return renderTracingActivity();
      case 'count':
        return renderCountingActivity();
      case 'match':
        return renderMatchingActivity();
      default:
        return renderDefaultActivity();
    }
  };

  const renderTracingActivity = () => {
    const letters = activity.content.data.letters ?? [];
    const currentLetter = letters[currentStep];

    if (!currentLetter) return renderDefaultActivity();
    
    return (
      <View style={styles.activityContent}>
        <View style={styles.traceHeader}>
          <Text style={styles.traceLetter}>{currentLetter}</Text>
          <Text style={styles.traceWord}>
            {getWordForLetter(currentLetter)}
          </Text>
        </View>
        
        <View style={styles.traceCanvas}>
          <TracingCanvas
            letter={currentLetter}
            onComplete={() => handleAnswer(true)}
            color={activity.color}
          />
        </View>
        
        <View style={styles.traceProgress}>
          {letters.map((l: string, i: number) => (
            <View key={l} style={[
              styles.traceStep,
              i <= currentStep && styles.traceStepDone,
              i === currentStep && styles.traceStepCurrent,
            ]}>
              <Text style={[
                styles.traceStepLetter,
                i <= currentStep && styles.traceStepLetterDone,
              ]}>{l}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderCountingActivity = () => {
    const questions = activity.content.data.questions ?? [];
    const currentQuestion = questions[currentStep];

    if (!currentQuestion) return renderDefaultActivity();
    
    return (
      <View style={styles.activityContent}>
        <View style={styles.countHeader}>
          <Text style={styles.countQuestion}>How many?</Text>
        </View>
        
        <View style={styles.countObjects}>
          <Text style={styles.countObjectsText}>{currentQuestion.objects}</Text>
        </View>
        
        <View style={styles.countOptions}>
          {(currentQuestion.options ?? []).map((opt: number, i: number) => (
            <TouchableOpacity
              key={i}
              onPress={() => handleAnswer(opt === currentQuestion.answer)}
              style={styles.countOption}
              activeOpacity={0.9}
            >
              <Text style={styles.countOptionText}>{opt}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderMatchingActivity = () => {
    const pairs = activity.content.data.pairs ?? [];
    const currentPair = pairs[currentStep];

    if (!currentPair) return renderDefaultActivity();
    
    return (
      <View style={styles.activityContent}>
        <View style={styles.matchHeader}>
          <TouchableOpacity
            onPress={() => playSound(`sound-${currentPair.sound}`)}
            style={styles.soundButton}
            activeOpacity={0.9}
          >
            <Text style={{ fontSize: 32 }}>🔊</Text>
            <Text style={styles.soundButtonText}>Listen</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.matchOptions}>
          {pairs.map((pair: { sound: string; image: string; word: string }, i: number) => (
            <TouchableOpacity
              key={i}
              onPress={() => handleAnswer(pair.sound === currentPair.sound)}
              style={[
                styles.matchOption,
                i === currentStep && styles.matchOptionCurrent,
              ]}
              activeOpacity={0.9}
            >
              <Text style={{ fontSize: 48 }}>{pair.image}</Text>
              <Text style={styles.matchOptionText}>{pair.word}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  const renderDefaultActivity = () => (
    <View style={styles.activityContent}>
      <Text style={styles.defaultText}>{activity.description}</Text>
      <TouchableOpacity
        onPress={() => completeActivity()}
        style={styles.defaultButton}
      >
        <Text style={styles.defaultButtonText}>Complete Activity</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Animated Background */}
      <View style={styles.background}>
        <Cloud style={{ top: 40, left: -60, opacity: 0.4 }} size="large" speed={35000} />
        <Cloud style={{ top: 120, right: -80, opacity: 0.3 }} size="medium" speed={45000} />
        <Cloud style={{ top: 250, left: -40, opacity: 0.5 }} size="small" speed={40000} />
      </View>

      <Animated.View style={[styles.content, containerStyle]}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={{ fontSize: 24 }}>←</Text>
          </TouchableOpacity>
          
          <View style={styles.headerInfo}>
            <Text style={styles.activityCategory}>{activity.category.toUpperCase()}</Text>
            <Text style={styles.activityTitle}>{activity.title}</Text>
          </View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => playSound('hint')}
              style={styles.hintButton}
            >
              <Text style={{ fontSize: 20 }}>💡</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, progressStyle]} />
          </View>
          <Text style={styles.progressText}>
            Step {currentStep + 1} of {getTotalSteps(activity)}
          </Text>
        </View>

        {/* Activity Content */}
        <View style={styles.activityArea}>
          {renderActivityContent()}
        </View>

        {/* Score Display */}
        <View style={styles.scoreDisplay}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Score</Text>
            <Text style={styles.scoreValue}>{score}</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Stars</Text>
            <Text style={styles.scoreValue}>
              {Array.from({ length: activity.rewards.stars }, (_, i) => (
                <Star key={i} size={18} filled={i < starsEarned} />
              ))}
            </Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreLabel}>Time</Text>
            <Text style={styles.scoreValue}>
              {formatTime(elapsedMs)}
            </Text>
          </View>
        </View>

        {/* Completion Celebration */}
        <Animated.View
          style={[styles.celebrationOverlay, celebrationStyle]}
          pointerEvents={showCelebration ? 'auto' : 'none'}
        >
          <View style={styles.celebrationContent}>
            <Text style={styles.celebrationIcon}>🎉</Text>
            <Text style={styles.celebrationTitle}>Amazing Job!</Text>
            <Text style={styles.celebrationSubtitle}>
              You earned {starsEarned} star{starsEarned !== 1 ? 's' : ''}!
            </Text>
            <View style={styles.celebrationStars}>
              {Array.from({ length: starsEarned }, (_, i) => (
                <Star key={i} size={32} delay={i * 150} />
              ))}
            </View>
            <TouchableOpacity
              onPress={() => {
                setShowCelebration(false);
              }}
              style={styles.celebrationButton}
            >
              <LinearGradient
                colors={theme.gradients.primary as unknown as readonly [string, string, ...string[]]}
                style={styles.celebrationButtonGradient}
              >
                <Text style={styles.celebrationButtonText}>Continue Exploring →</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          
          {/* Confetti particles */}
          {particles.map((p, i) => (
            <ConfettiParticle key={i} particle={p} />
          ))}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// Tracing Canvas Component
function TracingCanvas({ letter, onComplete, color }: { letter: string; onComplete: () => void; color: string }) {
  const strokesRef = useRef<{ x: number; y: number }[][]>([]);
  const currentStrokeRef = useRef<{ x: number; y: number }[]>([]);
  
  return (
    <View style={styles.traceCanvasInner}>
      <Text style={styles.traceGuide}>{letter}</Text>
      <TouchableOpacity
        style={styles.traceTouchArea}
        onPress={onComplete}
        activeOpacity={1}
      >
        <Text style={styles.traceInstruction}>Tap when done tracing</Text>
      </TouchableOpacity>
    </View>
  );
}

function getWordForLetter(letter: string): string {
  const words: Record<string, string> = {
    A: 'Apple', B: 'Ball', C: 'Cat', D: 'Dog', E: 'Elephant',
    F: 'Fish', G: 'Grapes', H: 'House', I: 'Ice Cream', J: 'Jellyfish',
    K: 'Kite', L: 'Lion', M: 'Monkey', N: 'Nest', O: 'Orange',
    P: 'Penguin', Q: 'Queen', R: 'Rabbit', S: 'Sun', T: 'Tiger',
    U: 'Umbrella', V: 'Van', W: 'Whale', X: 'Xylophone', Y: 'Yo-yo', Z: 'Zebra',
  };
  return words[letter] || letter;
}

function formatTime(ms: number): string {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function speak(text: string) {
  console.log('Speaking:', text);
}

function triggerHaptic(type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') {
  // Would use expo-haptics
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
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing[5],
    paddingTop: 50,
    paddingBottom: theme.spacing[4],
    zIndex: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  headerInfo: {
    flex: 1,
    paddingHorizontal: theme.spacing[3],
  },
  activityCategory: {
    ...globalStyles.textLabel,
    color: theme.colors.primary[500],
    fontSize: 11,
  },
  activityTitle: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 20,
    marginTop: 2,
  },
  headerActions: {
    paddingRight: theme.spacing[2],
  },
  hintButton: {
    width: 44,
    height: 44,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  progressContainer: {
    paddingHorizontal: theme.spacing[5],
    paddingBottom: theme.spacing[3],
  },
  progressTrack: {
    height: 6,
    backgroundColor: theme.colors.border,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    marginBottom: theme.spacing[2],
  },
  progressFill: {
    height: '100%',
    borderRadius: theme.borderRadius.full,
  },
  progressText: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  activityArea: {
    flex: 1,
    paddingHorizontal: theme.spacing[5],
    paddingVertical: theme.spacing[3],
  },
  activityContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  traceHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  traceLetter: {
    fontSize: 80,
    fontWeight: '800',
    color: theme.colors.text,
    fontFamily: 'Baloo2_800ExtraBold',
    lineHeight: 80,
  },
  traceWord: {
    ...globalStyles.textTitle,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing[2],
  },
  traceCanvas: {
    width: '100%',
    aspectRatio: 1,
    marginBottom: theme.spacing[4],
  },
  traceCanvasInner: {
    flex: 1,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.surface,
    borderWidth: 2,
    borderColor: theme.colors.border,
    position: 'relative',
    ...theme.shadows.md,
  },
  traceGuide: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -40 }, { translateY: -40 }],
    fontSize: 120,
    fontWeight: '800',
    color: theme.colors.border,
    fontFamily: 'Baloo2_800ExtraBold',
    opacity: 0.3,
  },
  traceTouchArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: theme.spacing[3],
  },
  traceInstruction: {
    ...globalStyles.textCaption,
    color: theme.colors.textMuted,
  },
  traceProgress: {
    flexDirection: 'row',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  traceStep: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  traceStepDone: {
    backgroundColor: theme.colors.success[500],
  },
  traceStepCurrent: {
    backgroundColor: theme.colors.primary[500],
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
  },
  traceStepLetter: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.textMuted,
  },
  traceStepLetterDone: {
    color: theme.colors.surface,
  },
  countHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  countQuestion: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 22,
  },
  countObjects: {
    marginBottom: theme.spacing[5],
  },
  countObjectsText: {
    fontSize: 80,
    lineHeight: 100,
    textAlign: 'center',
  },
  countOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[3],
    justifyContent: 'center',
    width: '100%',
  },
  countOption: {
    width: '45%',
    aspectRatio: 1,
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  countOptionText: {
    fontSize: 36,
    fontWeight: '800',
    color: theme.colors.text,
    fontFamily: 'Baloo2_800ExtraBold',
  },
  matchHeader: {
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  soundButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing[2],
    paddingHorizontal: theme.spacing[4],
    paddingVertical: theme.spacing[2],
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.primary[100],
    borderWidth: 2,
    borderColor: theme.colors.primary[300],
  },
  soundButtonText: {
    ...globalStyles.textBody,
    color: theme.colors.primary[500],
    fontWeight: theme.typography.fontWeights.bold,
  },
  matchOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing[3],
    justifyContent: 'center',
  },
  matchOption: {
    width: '45%',
    padding: theme.spacing[3],
    borderRadius: theme.borderRadius.xl,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: theme.colors.border,
    ...theme.shadows.md,
  },
  matchOptionCurrent: {
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.primary[50],
  },
  matchOptionText: {
    ...globalStyles.textBody,
    color: theme.colors.text,
    fontWeight: theme.typography.fontWeights.semibold,
    marginTop: theme.spacing[2],
  },
  defaultText: {
    ...globalStyles.textBody,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing[6],
  },
  defaultButton: {
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  defaultButtonText: {
    ...globalStyles.textButton,
    paddingVertical: theme.spacing[4],
    paddingHorizontal: theme.spacing[6],
  },
  scoreDisplay: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: theme.spacing[5],
    paddingVertical: theme.spacing[4],
    backgroundColor: theme.colors.surface,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  scoreItem: {
    alignItems: 'center',
  },
  scoreLabel: {
    ...globalStyles.textCaption,
    color: theme.colors.textSecondary,
    fontSize: 11,
  },
  scoreValue: {
    ...globalStyles.textTitle,
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: theme.typography.fontWeights.bold,
    flexDirection: 'row',
    gap: 2,
  },
  celebrationOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing[5],
    zIndex: 100,
  },
  celebrationContent: {
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.xxl,
    padding: theme.spacing[8],
    maxWidth: 320,
    width: '100%',
    ...theme.shadows['3d-strong'],
  },
  celebrationIcon: {
    fontSize: 64,
    marginBottom: theme.spacing[3],
  },
  celebrationTitle: {
    ...globalStyles.textHeadline,
    color: theme.colors.text,
    fontSize: 28,
    textAlign: 'center',
  },
  celebrationSubtitle: {
    ...globalStyles.textBody,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing[2],
    marginBottom: theme.spacing[4],
  },
  celebrationStars: {
    flexDirection: 'row',
    gap: theme.spacing[2],
    marginBottom: theme.spacing[5],
  },
  celebrationButton: {
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
    width: '100%',
    ...theme.shadows.md,
  },
  celebrationButtonGradient: {
    paddingVertical: theme.spacing[4],
    alignItems: 'center',
  },
  celebrationButtonText: {
    ...globalStyles.textButton,
    fontSize: 17,
  },
  confetti: {
    position: 'absolute',
  },
});