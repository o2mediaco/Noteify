# Project Architecture

## Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| React Native | 0.81.5 | Mobile app framework |
| Expo | SDK 54 | Development tooling, build system |
| TypeScript | 5.9 | Type-safe JavaScript |
| Firebase | 12.8.0 | Backend (auth, database, storage) |
| React Navigation | 7.x | Screen navigation |
| Google Cloud Vision API | REST | OCR text extraction from note images |
| OpenAI API | gpt-3.5-turbo | AI quiz generation from extracted text |

## Folder Structure

```
noteify/
├── src/
│   ├── components/           # Reusable UI pieces
│   │   ├── common/           # Shared components
│   │   │   ├── Avatar.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Input.tsx
│   │   │   └── ProgressBar.tsx
│   │   ├── notes/            # Note-specific components
│   │   │   ├── ImagePreview.tsx
│   │   │   ├── ImageSourcePicker.tsx
│   │   │   ├── NoteDetailsForm.tsx
│   │   │   └── WebFileUploader.tsx
│   │   └── quiz/             # Quiz-specific components (empty)
│   │
│   ├── config/               # App configuration
│   │   └── apiKeys.ts        # API keys (gitignored)
│   │
│   ├── screens/              # Full-page views
│   │   ├── auth/             # Login, Register, Welcome
│   │   ├── home/             # Dashboard
│   │   ├── notes/            # Notes list, scan note
│   │   ├── quiz/             # Quiz list, take quiz, results
│   │   ├── study/            # Study plans
│   │   └── profile/          # User profile
│   │
│   ├── navigation/           # React Navigation setup
│   │   └── index.tsx         # Root, Auth, Tab, Notes, Quiz navigators
│   │
│   ├── context/              # React Context (global state)
│   │   ├── AuthContext.tsx    # User auth state + streak calc
│   │   └── index.ts          # Exports
│   │
│   ├── services/             # External service integrations
│   │   ├── firebase.ts       # Firebase init and exports
│   │   ├── ocr.ts            # Google Cloud Vision OCR
│   │   ├── quizGenerator.ts  # OpenAI quiz generation
│   │   ├── spacedRepetition.ts # SM-2 algorithm
│   │   ├── studyPlan.ts      # Study plan CRUD
│   │   └── activityLog.ts    # Daily activity tracking
│   │
│   ├── hooks/                # Custom React hooks
│   │   └── useImagePicker.ts # Camera/gallery image picking
│   │
│   ├── theme/                # Design tokens
│   │   ├── colors.ts         # Dark theme color palette
│   │   ├── typography.ts     # Font styles (white text)
│   │   ├── spacing.ts        # Spacing, radius, purple glow shadows
│   │   └── index.ts          # Central export
│   │
│   ├── types/                # TypeScript definitions
│   │   └── index.ts          # All app types
│   │
│   └── utils/                # Utility functions (empty)
│
├── assets/                   # App icons and splash screens
├── notes/                    # Project documentation
├── App.tsx                   # Root component (StatusBar light)
├── index.ts                  # Entry point
├── app.json                  # Expo configuration
├── package.json              # Dependencies and scripts
├── tsconfig.json             # TypeScript config
└── .gitignore                # Git ignore rules (includes apiKeys.ts)
```

## Navigation Flow

```
App.tsx
└── AuthProvider (context)
    └── Navigation
        ├── [Not logged in] AuthStack
        │   ├── WelcomeScreen
        │   ├── LoginScreen
        │   └── RegisterScreen
        │
        └── [Logged in] MainTab (bottom tabs)
            ├── Home     → HomeScreen
            ├── Notes    → NotesNavigator
            │               ├── NotesList → NotesScreen
            │               └── ScanNote  → ScanNoteScreen
            ├── Quiz     → QuizNavigator
            │               ├── QuizList    → QuizScreen
            │               ├── TakeQuiz    → TakeQuizScreen
            │               └── QuizResults → QuizResultsScreen
            ├── Study    → StudyScreen
            └── Profile  → ProfileScreen
```

## Data Flow

### Standard Flow
```
User Action → Screen Component → Context/Service → Firebase → Response → Update UI
```

### Note Scanning Pipeline
```
Camera/Gallery → Upload to Storage → OCR (Vision API) → Quiz Gen (OpenAI) → Study Plan → Activity Log
```

### Quiz Flow
```
QuizScreen → TakeQuizScreen (answer questions) → QuizResultsScreen (save results, award points/gems)
```

### Spaced Repetition Flow
```
Note Scanned → ensureStudyPlan() → SM-2 params initialized
Quiz Completed → updateStudyPlanAfterQuiz() → SM-2 recalculates next review date
StudyScreen → getDuePlans() → shows "Due Today" badge
```

## TypeScript Types

All types are defined in `src/types/index.ts`:

- **User** - uid, email, displayName, subscription, streak, points, level, gems, notesCount
- **Note** - id, title, imageUrl, extractedText, subject, analyzedLevel, tags, processingStatus
- **Folder** - id, name, color, noteCount
- **QuizQuestion** - multiple_choice, true_false, fill_blank; includes options, correctAnswer, explanation, points
- **Quiz** - title, subject, questions, difficulty, isPrebuilt, noteId, estimatedTime
- **QuizResult** - score, accuracy, weakAreas, timeSpent, pointsEarned, answers[]
- **StudyPlan** - subject, noteIds, masteryLevel, nextReviewDate, SM-2 params (repetitions, easeFactor, interval)
- **Achievement** - title, icon, progress, target
- **Challenge** - daily/weekly/special, target, reward
- **Leaderboard** - weekly/monthly/all_time entries
- **UpcomingTest** - title, subject, date, reminderSet
- **Navigation params** - NotesStackParamList, QuizStackParamList

## Dependencies

### Core
- `expo` - Development framework
- `react` / `react-native` - UI framework
- `typescript` - Type safety

### Navigation
- `@react-navigation/native` - Navigation core
- `@react-navigation/native-stack` - Stack navigator
- `@react-navigation/bottom-tabs` - Tab navigator
- `react-native-screens` - Native screen optimization
- `react-native-gesture-handler` - Touch gestures
- `react-native-safe-area-context` - Safe area handling

### Backend
- `firebase` - Auth, Firestore, Storage

### Media
- `expo-camera` - Camera for note scanning
- `expo-image-picker` - Image selection
- `@expo/vector-icons` - Ionicons icon set

### External APIs (client-side, keys in config)
- Google Cloud Vision API - OCR text extraction
- OpenAI API - AI quiz question generation
