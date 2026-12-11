# KidzMVP Learning - Offline Educational App

A modern, fully offline-capable educational app for children (Pre-K to Grade 1) built with React Native, Expo, and TypeScript.

## Features

### Core Features
- **100% Offline-First** - All content works without internet
- **Multi-Child Profiles** - Separate progress tracking per child
- **Parent Dashboard** - Progress overview and profile management
- **No Ads, No Tracking** - COPPA compliant, privacy-first
- **Parent Gate** - Hold-to-continue gate for sensitive actions

### Educational Content (Implemented)
- **Counting 1-10** - Number recognition and counting practice
- **Phonics Match** - Letter-sound matching activity
- **ABC Trace** - Letter tracing with guided strokes

### Technical Stack
- **React Native 0.88** with **Expo SDK 58**
- **TypeScript** for type safety
- **Expo Router** for file-based navigation
- **SQLite** (expo-sqlite) for local database
- **React Native Reanimated 3** for animations
- **React Native Gesture Handler** for interactions
- **expo-audio** / **expo-video** for media playback
- **Zustand** for state management

## Project Structure

```
KidzApp/
├── app/                          # Expo Router pages
│   ├── _layout.tsx              # Root layout with hydration gate
│   ├── (tabs)/                  # Tab navigation
│   │   ├── _layout.tsx          # Tab layout
│   │   ├── index.tsx            # Home screen
│   │   ├── learning-paths.tsx   # Learning paths (placeholder)
│   │   ├── activities.tsx       # All activities
│   │   └── profile.tsx          # Profile & settings
│   ├── activity-detail/[id].tsx # Activity detail screen
│   ├── onboarding.tsx           # First-run onboarding
│   ├── user-selection.tsx       # Profile selection/creation
│   └── parent-dashboard/        # Parent dashboard
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── ActivityCard.tsx
│   │   ├── CategoryRow.tsx
│   │   ├── Cloud.tsx
│   │   ├── GreetingHeader.tsx
│   │   ├── LearningPathCard.tsx
│   │   ├── ParentGate.tsx
│   │   ├── Star.tsx
│   │   └── StatsBar.tsx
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
│   │   ├── useAnimations.ts
│   │   └── useAudio.ts
│   ├── db/                      # Database layer
│   │   ├── database.ts
│   │   ├── schema.ts
│   │   └── storage.ts
│   ├── styles/                  # Design system
│   │   ├── theme.ts
│   │   └── global.ts
│   ├── types/                   # TypeScript types
│   │   └── index.ts
│   ├── utils/                   # Utilities
│   │   ├── helpers.ts
│   │   ├── id.ts
│   │   └── storage.ts
├── assets/                      # Static assets
│   ├── images/
│   └── fonts/
├── android/                     # Generated native Android project
├── plugins/                     # Expo config plugins (empty)
└── metro.config.js              # Metro bundler config
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g @expo/cli`
- Android Emulator or iOS Simulator

### Installation

```bash
cd KidzApp
npm install
```

### Development

```bash
# Start development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios

# Run on Web
npm run web
```

### Building for Production

```bash
# Build for Android (local)
cd android && ./gradlew.bat assembleRelease -x :app:generateAutolinkingNewArchitectureFiles

# Build for iOS
eas build --platform ios

# EAS builds
eas build --platform android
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

Foreign keys enabled with `ON DELETE CASCADE` for automatic cleanup.

## Offline Architecture

1. **Local-First** - All reads/writes go to SQLite
2. **Asset Bundling** - All images bundled in app
3. **Data Export** - JSON export for backup (planned)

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
1. Add activity data to `ActivitiesScreen.tsx`
2. Create new activity type in `ActivityContent` type
3. Implement rendering in `ActivityDetailScreen`

## Performance

- Reanimated 3 worklets for 60fps animations
- FlashList for performant lists
- Hermes bytecode compilation
- R8 minification enabled for release builds

## Accessibility

- All interactive elements have accessibility labels
- Supports VoiceOver/TalkBack
- Scalable text sizes
- Haptic feedback via expo-haptics

## Privacy & Compliance

- **COPPA Compliant** - No personal data collection from children
- **No Analytics** - No tracking, no third-party SDKs
- **Local Storage Only** - Data never leaves device
- **No Accounts Required** - Works completely anonymously
- **Audio Permissions Removed** - No microphone/record audio permissions

## License

MIT License - Feel free to use for your own educational apps!

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Run checks: `npx tsc --noEmit && npm run lint`
5. Submit PR

---

Built for young learners everywhere!