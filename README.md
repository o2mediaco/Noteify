# Noteify

**AI-Powered Study Companion** - A React Native/Expo mobile app that helps students learn through AI-powered note scanning, personalized quizzes, and gamified study plans with spaced repetition.

## Tech Stack

- **React Native** 0.81.5 + **Expo SDK** 54
- **TypeScript** 5.9
- **Firebase** (Auth, Firestore, Storage)
- **React Navigation** 7

## Features

### Authentication
- Welcome onboarding screen with feature highlights
- Email/password login & registration with form validation
- 50 gems signup bonus for new users
- Global auth state management via AuthContext + Firebase

### Home Dashboard
- Personalized greeting with gamification stats (streak, gems, level/XP)
- Daily goal tracker with progress bar
- Quick actions: Scan Notes, Start Quiz, Study Plan, Calendar
- Continue learning section, daily challenges, and leaderboard preview

### Notes Management
- Search and folder organization with color-coded chips
- Note scanning via camera/image picker with OCR
- Note cards with title, subject, difficulty badges, and tags

### Quiz System
- Placement test for difficulty calibration
- Quick stats: completed count, average score, perfect scores
- Category filtering (Biology, Chemistry, Physics, Math, etc.)
- AI-generated quizzes from scanned notes
- Quiz results with detailed breakdown

### Study Planning
- Weekly activity tracker with visual calendar
- Spaced repetition algorithm for optimal review scheduling
- Study plans with mastery progress bars and next review dates
- Upcoming test management with countdown timers

### User Profile
- Avatar with initials fallback, level progress, and subscription badge
- Statistics grid: notes scanned, quizzes taken, study time, accuracy
- Achievements showcase and premium upgrade CTA
- Settings: notifications, appearance, privacy, help, about

### Reusable UI Components
- Button (primary, secondary, outline, ghost, danger)
- Card (elevated, outlined, filled)
- Input (with labels, errors, hints, icons)
- Badge, ProgressBar, Avatar

## Project Structure

```
noteify/
├── src/
│   ├── components/
│   │   ├── common/         # Reusable UI components
│   │   └── notes/          # Note-specific components
│   ├── config/             # API keys & configuration
│   ├── context/            # React Context providers
│   ├── hooks/              # Custom React hooks
│   ├── navigation/         # React Navigation setup
│   ├── screens/
│   │   ├── auth/           # Welcome, Login, Register
│   │   ├── home/           # Home Dashboard
│   │   ├── notes/          # Notes & Scan screens
│   │   ├── quiz/           # Quiz, TakeQuiz, Results
│   │   ├── study/          # Study planning
│   │   └── profile/        # User profile
│   ├── services/           # Firebase, OCR, quiz generation, spaced repetition
│   ├── theme/              # Colors, typography, spacing
│   └── types/              # TypeScript definitions
├── assets/                 # App icons & splash screen
├── notes/                  # Development documentation
├── App.tsx                 # App entry point
├── app.json                # Expo configuration
└── package.json
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- Firebase project (see [Firebase Setup](#firebase-setup))

### Installation

```bash
# Clone the repository
git clone https://github.com/eyesach/Noteify.git
cd Noteify

# Install dependencies
npm install

# Start the Expo dev server
npm start
```

### Running on Platforms

```bash
npm run android    # Android emulator/device
npm run ios        # iOS simulator/device (macOS only)
npm run web        # Web browser
```

### Firebase Setup

1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Add a web app and copy the config
3. Create `src/config/apiKeys.ts`:
   ```typescript
   export const firebaseConfig = {
     apiKey: 'YOUR_API_KEY',
     authDomain: 'YOUR_PROJECT.firebaseapp.com',
     projectId: 'YOUR_PROJECT_ID',
     storageBucket: 'YOUR_PROJECT.appspot.com',
     messagingSenderId: 'YOUR_SENDER_ID',
     appId: 'YOUR_APP_ID',
   };
   ```
4. Enable **Email/Password** authentication
5. Create a **Firestore** database (start in test mode)
6. Set up **Cloud Storage** (optional)

## Design

**Color Scheme:** Light Blue (#87CEEB) | Light Green (#90EE90) | White

The app features a consistent design system with:
- Semantic color palette with gamification colors
- Typography scale with pre-configured styles
- Consistent spacing scale (xs to 6xl)
- Elevation shadows and rounded corner presets

## License

This project is for educational purposes.
