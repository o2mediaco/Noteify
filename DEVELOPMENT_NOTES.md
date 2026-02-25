# Noteify Development Notes

## Project Overview

**Noteify** is a React Native/Expo mobile app that helps students learn through AI-powered note scanning, personalized quizzes, and gamified study plans with spaced repetition.

**Tech Stack:**
- React Native 0.81.5
- Expo SDK 54
- TypeScript 5.9
- Firebase (Auth, Firestore, Storage)
- React Navigation 7

**Color Scheme:** Light blue (#87CEEB), Light green (#90EE90), White

---

## Features Implemented

### 1. Authentication System
- **Welcome Screen** - Onboarding with feature highlights
- **Login Screen** - Email/password authentication with validation
- **Register Screen** - Account creation with:
  - Form validation (name, email, password, confirm password)
  - 50 gems signup bonus
  - Terms of service notice
- **AuthContext** - Global user state management with Firebase

### 2. Home Dashboard
- **Personalized greeting** with user's name
- **Gamification stats:**
  - Day streak counter
  - Gems balance
  - Current level with XP progress
- **Daily goal tracker** with progress bar
- **Quick actions grid:**
  - Scan Notes
  - Start Quiz
  - Study Plan
  - Calendar
- **Continue learning** section for in-progress content
- **Daily challenges** with gem rewards
- **Leaderboard preview** showing top 3 users

### 3. Notes Management
- **Search functionality** for notes
- **Folder organization** with color-coded chips
- **Scan Notes CTA** - prominent call-to-action for scanning
- **Note cards** displaying:
  - Title and subject
  - Difficulty level badge (beginner/intermediate/advanced)
  - Tags
  - Creation date
- **Empty state** for no notes

### 4. Quiz System
- **Placement test CTA** - for finding the right difficulty level
- **Quick stats:** Completed count, average score, perfect scores
- **Category filtering** (All, Biology, Chemistry, Physics, Math, My Quizzes)
- **Quiz cards** with:
  - Title and subject
  - Difficulty badge (easy/medium/hard)
  - Question count and estimated time
  - Play button
- **Prebuilt quizzes** vs **Generated from notes** distinction
- **Weekly leaderboard** teaser

### 5. Study Planning
- **Weekly activity tracker** - visual calendar of study days
- **Spaced repetition info card** explaining the learning method
- **Study plans** with:
  - Subject name
  - Mastery level progress bar
  - Notes and quizzes count
  - Next review date
  - "Due Today" badges
- **Upcoming tests:**
  - Test name and subject
  - Days countdown
  - Notes linked count
- **Add test to calendar** button

### 6. User Profile
- **Profile card:**
  - Avatar with initials fallback
  - Name and email
  - Subscription badge (Free/Premium)
- **Level progress** with points to next level
- **Quick stats:** Streak, gems, total points
- **Statistics grid:**
  - Notes scanned
  - Quizzes taken
  - Total study time
  - Average accuracy
- **Achievements showcase** (locked/unlocked)
- **Premium upgrade CTA** for free users
- **Settings menu:**
  - Notifications
  - Appearance
  - Privacy & Security
  - Help & Support
  - About
- **Sign out** button

### 7. Reusable UI Components
- **Button** - primary, secondary, outline, ghost, danger variants
- **Card** - elevated, outlined, filled variants
- **Input** - with labels, errors, hints, icons
- **Badge** - status indicators with colors
- **ProgressBar** - customizable with labels
- **Avatar** - image or initials fallback

### 8. Design System (Theme)
- **Colors** - Primary, secondary, semantic, gamification colors
- **Typography** - Font sizes, weights, pre-configured styles
- **Spacing** - Consistent spacing scale (xs to 6xl)
- **Shadows** - Elevation levels for depth
- **Border radius** - Rounded corner presets

---

## What is Firebase?

Firebase is Google's Backend-as-a-Service (BaaS) platform that provides ready-to-use backend services for mobile and web apps. Instead of building your own servers, databases, and authentication systems, Firebase gives you these out of the box.

### Firebase Services Used in Noteify:

1. **Firebase Authentication (`auth`)**
   - Handles user signup, login, password reset
   - Manages user sessions automatically
   - Supports email/password, Google, Apple, etc.

2. **Cloud Firestore (`db`)**
   - NoSQL document database
   - Stores user data, notes, quizzes, progress
   - Real-time sync across devices
   - Offline support

3. **Cloud Storage (`storage`)**
   - Stores user-uploaded files
   - Used for scanned note images
   - Profile pictures

---

## How to Set Up Firebase

### Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project"
3. Enter project name: `noteify` (or your preferred name)
4. Choose whether to enable Google Analytics (recommended)
5. Click "Create project"

### Step 2: Add a Web App to Your Project

1. In your Firebase project, click the gear icon > "Project settings"
2. Scroll down to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register app with nickname: `noteify-app`
5. Copy the `firebaseConfig` object shown

### Step 3: Update Your Firebase Config

Open `src/services/firebase.ts` and replace the placeholder values:

```typescript
const firebaseConfig = {
  apiKey: 'AIzaSy...',           // Your actual API key
  authDomain: 'noteify-xxxxx.firebaseapp.com',
  projectId: 'noteify-xxxxx',
  storageBucket: 'noteify-xxxxx.appspot.com',
  messagingSenderId: '123456789',
  appId: '1:123456789:web:abc123...',
};
```

### Step 4: Enable Authentication

1. In Firebase Console, go to "Authentication" (left sidebar)
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

### Step 5: Set Up Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select your region (choose closest to your users)
5. Click "Enable"

### Step 6: Set Up Storage (Optional for now)

1. In Firebase Console, go to "Storage"
2. Click "Get started"
3. Choose "Start in test mode"
4. Click "Next" and "Done"

### Security Rules (For Production)

When going to production, update your Firestore rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }

    // Notes belong to users
    match /notes/{noteId} {
      allow read, write: if request.auth != null &&
        resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## Project Structure

```
noteify/
├── src/
│   ├── components/
│   │   └── common/          # Reusable UI components
│   │       ├── Avatar.tsx
│   │       ├── Badge.tsx
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── Input.tsx
│   │       ├── ProgressBar.tsx
│   │       └── index.ts
│   ├── context/
│   │   ├── AuthContext.tsx  # User authentication state
│   │   └── index.ts
│   ├── navigation/
│   │   └── index.tsx        # Navigation structure
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── WelcomeScreen.tsx
│   │   │   ├── LoginScreen.tsx
│   │   │   └── RegisterScreen.tsx
│   │   ├── home/
│   │   │   └── HomeScreen.tsx
│   │   ├── notes/
│   │   │   └── NotesScreen.tsx
│   │   ├── quiz/
│   │   │   └── QuizScreen.tsx
│   │   ├── study/
│   │   │   └── StudyScreen.tsx
│   │   └── profile/
│   │       └── ProfileScreen.tsx
│   ├── services/
│   │   └── firebase.ts      # Firebase initialization
│   ├── theme/
│   │   ├── colors.ts
│   │   ├── typography.ts
│   │   ├── spacing.ts
│   │   └── index.ts
│   └── types/
│       └── index.ts         # TypeScript definitions
├── App.tsx                  # App entry point
├── app.json                 # Expo config
└── package.json
```

---

## Next Steps / TODO

### High Priority
- [ ] Implement actual note scanning with camera
- [ ] Integrate AI for note analysis (OCR + quiz generation)
- [ ] Build quiz-taking flow (questions, answers, results)
- [ ] Implement spaced repetition algorithm
- [ ] Connect screens to Firestore for data persistence

### Medium Priority
- [ ] Add push notifications for study reminders
- [ ] Implement calendar with test management
- [ ] Build leaderboard with real user data
- [ ] Add social features (friends, challenges)
- [ ] Implement premium subscription with payments

### Low Priority
- [ ] Dark mode support
- [ ] Offline mode with data sync
- [ ] Export/share notes and quizzes
- [ ] Achievement system
- [ ] Analytics dashboard

---

## Running the App

```bash
# Install dependencies
npm install

# Start Expo dev server
npm start

# Run on specific platform
npm run android
npm run ios
npm run web
```

---

## Notes

- All screens currently use mock data for demonstration
- Firebase needs to be configured with real credentials
- The app uses bottom tab navigation with 5 main screens
- Authentication flow redirects between Auth and Main stacks automatically
- Components use the theme system for consistent styling

---

*Last Updated: January 2026*
