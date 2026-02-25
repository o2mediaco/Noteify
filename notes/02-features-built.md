# Features Built So Far

## Design System (Theme)

All files in `src/theme/`

### Colors (`colors.ts`)
- **Background:** Deep black (#0A0A0F), Surface (#14141F), SurfaceLight (#1E1E2E)
- **Primary:** Purple (#7C5CFC), PrimaryLight (#A78BFA), PrimaryDark (#6344E0)
- **Secondary:** Cyan (#22D3EE), SecondaryLight (#67E8F9), SecondaryDark (#06B6D4)
- **Text:** White (#F9FAFB), TextSecondary (#9CA3AF), TextLight (#6B7280)
- **Accent:** Pink (#F472B6)
- **Semantic:** Success (#4ADE80), Error (#FF5A5A), Warning (#FBBF24)
- **Gamification:** Gold (#F59E0B), Silver (#9CA3AF), Bronze (#CD7F32), Gems (#A855F7)
- **Borders:** White at 8% opacity, purple glow shadows

### Typography (`typography.ts`)
- Font sizes from xs (10px) to 6xl (48px)
- Pre-configured heading styles (h1-h5)
- h1/h2 use extrabold (800) weight
- Default text color: white (#F9FAFB)
- Body, caption, label, button, and link styles

### Spacing (`spacing.ts`)
- Scale from xs (4) to 6xl (64)
- Border radius presets (none, sm, md, lg, xl, 2xl, full)
- Shadow presets with purple glow tint on lg/xl elevations
- Android elevation support

---

## Reusable UI Components

All files in `src/components/common/`

### Button (`Button.tsx`)
- **Variants:** primary (purple), secondary (cyan), outline (purple border glow), ghost, danger
- **Sizes:** sm, md, lg
- **Shape:** Pill (full border radius)
- **Features:** leftIcon, rightIcon, loading spinner, disabled state, fullWidth

### Card (`Card.tsx`)
- **Variants:** elevated (dark surface + purple glow shadow), outlined (dark bg + white/8 border), filled (lighter dark)
- Supports onPress for touchable cards
- Customizable padding

### Input (`Input.tsx`)
- Dark surface background, white/10 border
- White text, gray placeholder
- Purple focus ring on active
- Label, error message, hint text
- Left and right icon support
- Password visibility toggle built-in

### Badge (`Badge.tsx`)
- **Variants:** primary, secondary, success, warning, error, info
- Semi-transparent colored backgrounds (e.g. `rgba(124,92,252,0.2)`)
- **Sizes:** sm, md
- Optional icon support

### ProgressBar (`ProgressBar.tsx`)
- Dark track (#1E1E2E), colored fill
- 0-100% range
- Customizable height, color, background
- Optional label and percentage display

### Avatar (`Avatar.tsx`)
- **Sizes:** sm (32), md (48), lg (64), xl (96)
- Image URL support
- Purple gradient background for initials fallback

---

## Note-Specific Components

All files in `src/components/notes/`

### WebFileUploader (`WebFileUploader.tsx`)
- Dark dashed border with purple accent
- File input for web platform

### ImageSourcePicker (`ImageSourcePicker.tsx`)
- Dark cards for camera/gallery selection
- Used on mobile platforms

### ImagePreview (`ImagePreview.tsx`)
- Dark container for image preview before saving

### NoteDetailsForm (`NoteDetailsForm.tsx`)
- Dark inputs for title, subject, tags
- Dark subject chips for selection
- Save/back buttons

---

## Authentication

### AuthContext (`src/context/AuthContext.tsx`)
- Global user state with React Context
- Firebase Auth listener (onAuthStateChanged)
- Functions: signIn, signUp, signOut, updateUser
- Creates Firestore user document on signup
- New users get 50 gems bonus
- **Streak calculation on login:** Calculates consecutive study days from `activityLog` and updates user doc

### Welcome Screen (`src/screens/auth/WelcomeScreen.tsx`)
- Dark background with purple glow logo
- "Noteify" title with bold white text
- Three feature preview cards (dark surface cards):
  - Scan Notes - AI-powered note scanning
  - Smart Quizzes - Personalized to your level
  - Track Progress - Spaced repetition learning
- Pill-shaped "Get Started" button (purple)
- "I already have an account" link

### Login Screen (`src/screens/auth/LoginScreen.tsx`)
- Dark background with dark input fields
- Purple focus borders on inputs
- Email and password fields with icons
- Form validation (required fields, email format)
- **"Forgot Password?" — Real implementation** using Firebase `sendPasswordResetEmail` with email prompt
- Loading state during sign-in
- Error alerts for failed login

### Register Screen (`src/screens/auth/RegisterScreen.tsx`)
- Dark background with dark inputs
- Four fields: Full Name, Email, Password, Confirm Password
- Validation: name length, email format, password length, password match
- "Get 50 gems free" bonus badge
- Terms of Service notice

---

## Navigation (`src/navigation/index.tsx`)

### Structure
- **RootStack:** Auth or Main (based on login state)
- **AuthStack:** Welcome > Login > Register
- **MainTab:** Bottom tab navigator with 5 tabs
- **NotesStack:** Notes list > ScanNote (nested stack)
- **QuizStack:** QuizList > TakeQuiz > QuizResults (nested stack)

### Bottom Tabs
| Tab     | Icon               | Screen / Navigator  |
|---------|--------------------|---------------------|
| Home    | home / home-outline | HomeScreen          |
| Notes   | document-text      | NotesNavigator      |
| Quiz    | help-circle        | QuizNavigator       |
| Study   | book               | StudyScreen         |
| Profile | person             | ProfileScreen       |

### Tab Bar Styling
- Dark background (#14141F)
- Purple active color (#7C5CFC)
- 65px height with padding

---

## Home Screen (`src/screens/home/HomeScreen.tsx`)

- **Header:** Greeting with user name, notification bell (alerts "no notifications"), gems counter
- **Stats row:** Streak (fire icon), Gems (diamond), Level (trophy) — all from real user data
- **Daily Goal card:** Progress computed from today's `activityLog` (quizzes taken / 3 goal)
- **Quick Actions grid (2x2):**
  - Scan Notes (camera icon, blue)
  - Start Quiz (play icon, green)
  - Study Plan (book icon, accent)
  - Calendar (calendar icon, yellow)
- **Continue Learning:** Fetches most recent note from Firestore, or shows "Scan your first note to get started"
- **Daily Challenges:** Shows "No Active Challenges" empty state
- **Leaderboard:** Shows current user or "Start earning points" empty state; "See All" alerts coming soon

---

## Notes Screen (`src/screens/notes/NotesScreen.tsx`)

- **Header:** "My Notes" title, add button
- **Search bar:** Dark background, search icon, text input, clear button
- **Scan CTA card:** Camera icon, "Scan Now" button
- **Folder chips:** Dynamically computed from user's note subjects
- **Note cards:** Each shows:
  - Document icon, title, subject
  - Difficulty badge (beginner=green, intermediate=yellow, advanced=red)
  - Tags, date
  - Data fetched from Firestore `notes` collection
- **Empty state:** Icon + message when no notes found

---

## Scan Note Screen (`src/screens/notes/ScanNoteScreen.tsx`)

3-step flow: Upload > Preview > Save

### Full Processing Pipeline (on save):
1. **Upload image** to Firebase Storage
2. **OCR text extraction** via Google Cloud Vision API (if configured)
3. **Auto-generate quiz** via OpenAI API (if configured and text >= 20 chars)
4. **Create/update study plan** for the note's subject
5. **Log activity** (+5 points, +1 note scanned)

### Processing Status Overlay
Shows current step while saving: "Uploading image...", "Extracting text...", "Generating quiz...", "Setting up study plan..."

### Error Handling
Each step is non-blocking — if OCR or quiz generation fails, the note is still saved.

---

## Quiz Screen (`src/screens/quiz/QuizScreen.tsx`)

- **Header:** "Quizzes" title, history button (alerts coming soon)
- **Stats row:** Completed, Avg Score, Perfect — computed from Firestore `quizResults`
- **Category filters:** Dynamically computed from user's quiz subjects
- **Quiz cards:** Fetched from Firestore `quizzes` collection, each shows:
  - Title and difficulty badge
  - Question count and estimated time
  - Subject tag, play button
- **Empty state:** "No quizzes yet — Scan notes to auto-generate quizzes"
- Tapping play navigates to TakeQuizScreen

---

## Take Quiz Screen (`src/screens/quiz/TakeQuizScreen.tsx`)

- **Header:** Quiz title, close button (quit confirmation), question counter
- **Progress bar:** Updates as questions are answered
- **Question types:** Multiple choice, true/false, fill-in-the-blank
- **Answer selection:** Visual feedback with green (correct) / red (incorrect)
- **Animated transitions** between questions
- **Feedback card:** Shows correct/incorrect with explanation after each answer
- **Results saving:** Score, accuracy, time spent, points earned saved to Firestore `quizResults`
- **Quiz completion counter** incremented on finish

---

## Quiz Results Screen (`src/screens/quiz/QuizResultsScreen.tsx`)

- **Score circle:** Large percentage display, color-coded (green >= 80%, yellow >= 60%, red < 60%)
- **Stats grid:** Correct count, time spent, points earned, gems earned
- **Score breakdown:** Progress bar showing correct vs total
- **Answer review:** Colored dots for each question (green = correct, red = wrong)
- **Awards:** Points (+10 per correct answer) and gems (+5 per quiz) saved to user doc
- **Activity logged** to daily `activityLog`
- **Buttons:** "Try Again" or "Back to Quizzes"

---

## Study Screen (`src/screens/study/StudyScreen.tsx`)

- **Header:** "Study Plan" title, calendar button (alerts coming soon)
- **Weekly activity card:** 7 day dots (Mon-Sun) from real `activityLog` data
  - Checkmark on active days, highlighted current day
  - "X study days this week" computed from real data
- **Spaced Repetition info card:** Explanation of SM-2 algorithm
- **Study Plans list:** Fetched from Firestore `studyPlans`, each shows:
  - Subject name and note count
  - "Due Today" badge (via `isDueForReview()`)
  - Mastery level progress bar (color-coded)
  - Next review date
  - "Study Now" button for due items
- **"+ New Plan" link:** Alerts that plans are auto-created when scanning notes
- **Empty state:** "No study plans yet"

---

## Profile Screen (`src/screens/profile/ProfileScreen.tsx`)

- **Header:** "Profile" title, settings gear (alerts coming soon)
- **Profile card:**
  - Avatar (initials or image), display name and email
  - Free/Premium badge, level progress bar
  - Quick stats: Streak, Gems, Total Points — from real user data
- **Statistics grid:**
  - Notes Scanned (real count from Firestore)
  - Quizzes Taken (real count from `quizResults`)
  - Study Time and Avg Accuracy show "--" until real data exists
- **Achievements:** Empty state "No achievements yet — Keep studying to unlock achievements!"
- **Premium CTA:** Upgrade pitch
- **Settings menu:** Notifications, Appearance, Privacy, Help, About
- **Sign Out button**

---

## Backend Services

### OCR Service (`src/services/ocr.ts`)
- Google Cloud Vision API integration
- `extractTextFromImage()` — supports base64, remote URLs, local file URIs
- `isOCRConfigured()` — checks if a real API key is set
- `validateOCRApiKey()` — tests key validity
- Uses both `TEXT_DETECTION` and `DOCUMENT_TEXT_DETECTION` features

### Quiz Generator (`src/services/quizGenerator.ts`)
- OpenAI API (gpt-3.5-turbo) integration
- `generateQuiz()` — generates questions from extracted text
- Question types: multiple_choice (60%), true_false (20%), fill_blank (20%)
- Points scale by difficulty: easy=10, medium=15, hard=20
- `isQuizConfigured()` — checks if a real API key is set

### Spaced Repetition (`src/services/spacedRepetition.ts`)
- SM-2 algorithm implementation
- `calculateNextReview()` — computes next review date based on performance
- `scoreToQuality()` — maps quiz scores (0-100) to SM-2 quality (0-5)
- `calculateMasteryLevel()` — returns beginner/intermediate/advanced/expert
- `isDueForReview()` — checks if a plan needs review today

### Study Plan (`src/services/studyPlan.ts`)
- `ensureStudyPlan()` — creates a plan for a subject if none exists
- `getStudyPlans()` — fetches all plans for a user
- `updateStudyPlanAfterQuiz()` — updates SM-2 params after quiz completion
- `getDuePlans()` — returns plans that need review today

### Activity Log (`src/services/activityLog.ts`)
- Daily activity tracking with Firestore
- Doc IDs: `{userId}_{YYYY-MM-DD}` format
- `logActivity()` — increments daily counters (quizzes, notes, points, etc.)
- `getWeeklyActivity()` — returns 7-day activity array
- `calculateStreak()` — counts consecutive days with activity

### API Key Config (`src/config/apiKeys.ts`)
- Centralized API key storage (gitignored)
- Placeholder values for Google Cloud Vision and OpenAI keys
- Used by `ocr.ts` and `quizGenerator.ts` services

---

## Gamification (Real Data)

### Points System
- +10 points per correct quiz answer
- +5 points per note scanned
- Points saved to user doc and activity log

### Gems
- +5 gems per completed quiz
- +50 gems on signup
- Gems displayed in home header

### Streaks
- Calculated from `activityLog` on login
- Counts consecutive days with any study activity
- Resets if a day is missed
- Displayed on home screen and profile

### Levels
- Level = floor(totalPoints / 1000) + 1
- Progress bar on profile screen
