# KidzMVP Learning - Offline Educational App

A modern, fully offline-capable educational app for children (Pre-K to Grade 5) built with React Native, Expo, and TypeScript.

## Features

### 🎯 Core Features
- **100% Offline-First** - All content works without internet
- **Adaptive Learning** - Activities adjust to child's level
- **Multi-Child Profiles** - Separate progress tracking per child
- **Parent Dashboard** - Detailed analytics and progress reports
- **No Ads, No Tracking** - COPPA compliant, privacy-first

### 📚 Educational Content
- **ABCs & Phonics** - Letter tracing, sound matching, phonics blends
- **Mathematics** - Counting, addition, shapes, patterns
- **Reading** - Sight words, story time, comprehension
- **Logic & Puzzles** - Memory games, sequences, patterns
- **Creativity** - Drawing, music, storytelling
- **World Knowledge** - Animals, geography, cultures

### 🎨 Design & UX
- **Modern 3D-Style UI** - Depth, shadows, gradients
- **Kid-Friendly Colors** - Vibrant, accessible palette
- **Smooth Animations** - 60fps with Reanimated 3
- **Haptic Feedback** - Tactile responses
- **Voice Instructions** - Text-to-speech for pre-readers
- **Accessibility** - Screen reader support, high contrast

### 🔧 Technical Stack
- **React Native 0.74** with **Expo 51**
- **TypeScript** for type safety
- **Expo Router** for file-based navigation
- **SQLite** (expo-sqlite) for local database
- **React Native Reanimated 3** for animations
- **React Native Gesture Handler** for interactions
- **Expo AV** for audio playback
- **Zustand** for state management
- **React Native Skia** for 2D graphics

## Project Structure

```
KidzApp/
├── app/                          # Expo Router pages
│   ├── _layout.tsx              # Root layout
│   ├── (tabs)/                  # Tab navigation
│   │   ├── _layout.tsx          # Tab layout
│   │   ├── index.tsx            # Home screen
│   │   ├── learning-paths.tsx   # Learning paths
│   │   ├── activities.tsx       # All activities
│   │   └── profile.tsx          # Profile & settings
│   ├── activity-detail/[id].tsx # Activity detail
│   └── parent-dashboard/        # Parent dashboard
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── ActivityCard.tsx
│   │   ├── LearningPathCard.tsx
│   │   ├── Star.tsx
│   │   ├── Cloud.tsx
│   │   ├── GreetingHeader.tsx
│   │   ├── StatsBar.tsx
│   │   └── CategoryRow.tsx
│   ├── screens/                 # Screen components
│   │   ├── HomeScreen.tsx
│   │   ├── LearningPathsScreen.tsx
│   │   ├── ActivitiesScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── ActivityDetailScreen.tsx
│   │   ├── ParentDashboardScreen.tsx
│   │   ├── OnboardingScreen.tsx
│   │   └── UserSelectionScreen.tsx
│   ├── context/                 # React Context providers
│   │   └── AppContext.tsx
│   ├── hooks/                   # Custom hooks
│   │   ├── useAudio.ts
│   │   └── useAnimations.ts
│   ├── db/                      # Database layer
│   │   ├── database.ts
│   │   └── schema.ts
│   ├── navigation/              # Navigation config
│   │   └── AppNavigator.tsx
│   ├── styles/                  # Design system
│   │   ├── theme.ts
│   │   └── global.ts
│   ├── types/                   # TypeScript types
│   │   └── index.ts
│   └── utils/                   # Utilities
│       ├── helpers.ts
│       └── storage.ts
├── assets/                      # Static assets
│   ├── images/
│   ├── fonts/
│   └── animations/
└── App.tsx                      # App entry point
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- iOS Simulator (Mac) or Android Emulator

### Installation

```bash
cd KidzApp
npm install
```

### Development

```bash
# Start development server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on Web
npm run web
```

### Building for Production

```bash
# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Build for both
eas build --platform all
```

## Database Schema

The app uses SQLite with the following tables:
- `users` - Child profiles
- `activity_progress` - Per-activity completion data
- `achievements` - Unlocked achievements
- `daily_stats` - Daily learning statistics
- `learning_path_progress` - Path completion tracking
- `app_settings` - Global app settings
- `sync_queue` - Offline sync queue

## Offline Architecture

1. **Local-First** - All reads/writes go to SQLite
2. **Background Sync** - Queue mutations when online
3. **Asset Bundling** - All images/audio bundled in app
4. **Conflict Resolution** - Last-write-wins with timestamps
5. **Data Export** - JSON export for backup

## Customization

### Theming
Edit `src/styles/theme.ts` to customize:
- Color palette
- Typography
- Spacing
- Shadows
- Border radius
- Animations

### Adding Activities
1. Add activity data to screen components
2. Create new activity type in `ActivityContent` type
3. Implement rendering in `ActivityDetailScreen`

### Adding Languages
1. Add language to `UserSettings` type
2. Create translation files in `src/i18n/`
3. Update `useAudio` for TTS voice selection

## Performance Tips

- Use `FlashList` for large lists
- Memoize components with `React.memo`
- Use `useNativeDriver: true` for animations
- Lazy-load heavy screens
- Bundle assets efficiently

## Accessibility

- All interactive elements have accessibility labels
- Supports VoiceOver/TalkBack
- High contrast mode support
- Scalable text sizes
- Haptic feedback alternatives

## Privacy & Compliance

- **COPPA Compliant** - No personal data collection from children
- **No Analytics** - No tracking, no third-party SDKs
- **Local Storage Only** - Data never leaves device
- **No Accounts Required** - Works completely anonymously

## License

MIT License - Feel free to use for your own educational apps!

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Run tests: `npm test`
5. Submit PR

---

Built with ❤️ for young learners everywhere!