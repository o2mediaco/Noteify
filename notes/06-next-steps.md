# Next Steps

## What's Done

- [x] Project setup (Expo, TypeScript, Firebase)
- [x] Dark theme design system (colors, typography, spacing, purple glow shadows)
- [x] 6 reusable UI components (Button, Card, Input, Badge, ProgressBar, Avatar) — all dark-themed
- [x] Firebase configuration with real credentials
- [x] Authentication context and flow (with streak calculation on login)
- [x] Navigation (auth stack + bottom tabs + nested Notes stack + nested Quiz stack)
- [x] 3 auth screens (Welcome, Login, Register) — dark theme, real Forgot Password
- [x] 5 main screens (Home, Notes, Quiz, Study, Profile) — dark theme, all real Firestore data
- [x] 4 note sub-components (WebFileUploader, ImageSourcePicker, ImagePreview, NoteDetailsForm)
- [x] Note scanning pipeline: Upload > OCR text extraction > Auto quiz generation > Study plan creation > Activity logging
- [x] OCR service (Google Cloud Vision API integration)
- [x] Quiz generator service (OpenAI API integration)
- [x] TakeQuizScreen (interactive quiz-taking with feedback)
- [x] QuizResultsScreen (score display, points/gems awards, answer review)
- [x] Spaced repetition service (SM-2 algorithm)
- [x] Study plan service (auto-creation, SM-2 updates after quizzes)
- [x] Activity log service (daily tracking, weekly view, streak calculation)
- [x] Gamification wired with real data (points, gems, streaks, levels)
- [x] All mock/placeholder data removed — every screen uses Firestore queries
- [x] All empty button handlers fixed (notifications, history, calendar, settings, etc.)
- [x] Centralized API key config (gitignored)
- [x] TypeScript compiles with zero errors

## What Still Needs to Be Built

### Priority 1: Missing Core Features

**Note Detail Screen**
- View a single note with its extracted text
- Edit note title, subject, tags
- View/retake associated quiz
- Delete note

**Study Session Flow**
- "Study Now" button on due plans should open the note content
- Quick quiz integration within study sessions
- Track minutes studied per session

**Placement Quiz System**
- Initial placement quiz to assess student level
- Level assignment algorithm
- Progressive difficulty adjustment based on performance

### Priority 2: Engagement Features

**Achievement System**
- Define achievement criteria (First Steps, Quiz Master, Note Ninja, Streak King, etc.)
- Track progress toward each achievement
- Unlock notifications
- Display on profile

**Leaderboard**
- Weekly/monthly score aggregation from all users
- Friend system
- Rankings with Firestore queries
- Currently shows only current user

**Daily Challenges**
- Generate daily/weekly challenge goals
- Track completion
- Award bonus gems/points
- Currently shows empty state

### Priority 3: Calendar & Notifications

**Test Calendar**
- Add upcoming tests with dates
- Calendar view UI
- Test countdown display on Study screen

**Push Notifications**
- Study reminders via expo-notifications
- Test date reminders
- Streak-at-risk warnings
- Daily goal nudges

### Priority 4: Polish & Production

**Security**
- Update Firestore rules from `if true` to proper user-scoped rules (template in 03-firebase-setup.md)
- Move API keys to a backend proxy instead of client-side embedding
- Rate limiting for API calls

**Premium/Payments**
- Subscription management (RevenueCat or similar)
- Feature gating (unlimited scans, advanced analytics)
- Payment integration

**Offline Support**
- Firestore offline persistence
- Queue operations when offline
- Sync when back online

**Performance**
- Image compression before upload
- Pagination for notes/quizzes lists
- Caching for frequently accessed data

**Social Features**
- Friend system
- Shared study plans
- Group quizzes

## API Keys Required

| Service | Purpose | Status |
|---------|---------|--------|
| Google Cloud Vision API | OCR text extraction | Config file created, needs real key |
| OpenAI API | AI quiz generation | Config file created, needs real key |

Keys go in `src/config/apiKeys.ts` (gitignored). See `notes/04-how-to-run.md` for setup instructions.
