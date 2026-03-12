# Security Audit — Noteify

**Date:** March 12, 2026
**Reviewed by:** o2mediaco

> **URGENT: Make this repository private IMMEDIATELY.** It contains a live Firebase API key and the Firestore database is currently wide open (`allow read, write: if true`). All user data is publicly accessible right now.

---

## Summary

| Severity | Count |
|----------|-------|
| Critical | 3 |
| High | 6 |
| Medium | 6 |
| Low | 4 |

---

## Critical Findings

### 1. Live Firebase API Key Hardcoded in Source Code
- **File:** `src/services/firebase.ts` (lines 9–14)
- The full Firebase config (API key, project ID, app ID) for project `noteify-5e783` is committed to this public repository. Anyone can use these credentials to interact with your Firebase project.
- **Fix:** Rotate the API key in Firebase Console immediately. Move config to environment variables (`.env` file, gitignored). Use `expo-constants` to inject at build time.

### 2. Firestore Security Rules Are Fully Open
- **Documented in:** `notes/03-firebase-setup.md` (lines 67–75)
- The live Firestore rules are `allow read, write: if true`. This means **anyone on the internet** can read all user data (notes, emails, quiz results, points) and write/delete any document — no authentication required.
- **Fix:** Deploy the production rules already written in that same document. Do this before anything else.

### 3. Firebase Storage Has No Security Rules
- User-uploaded note images are stored at `notes/{userId}/` with default open rules. Anyone can read or overwrite any user's images.
- **Fix:** Add Storage security rules restricting access to the owning user's UID.

---

## High Findings

### 4. Client Controls Points, Gems, Level, and Subscription
- **Files:** `QuizResultsScreen.tsx` (~line 71), `AuthContext.tsx` (~line 92)
- Points and gems are calculated client-side and written directly to Firestore. Combined with open rules, any user can set their own `totalPoints`, `gems`, `level`, or `subscription` to any value — including upgrading to `premium`.
- **Fix:** Move points/subscription logic to Firebase Cloud Functions.

### 5. No Rate Limiting on Authentication
- **File:** `LoginScreen.tsx`
- No cooldown on login attempts or password reset emails. Enables brute force attacks and email flooding.
- **Fix:** Add client-side cooldowns; configure Firebase Auth blocking functions.

### 6. Insecure Direct Object Reference (IDOR)
- **Files:** `TakeQuizScreen.tsx`, `QuizResultsScreen.tsx`
- Quizzes and results are fetched by document ID from route params without verifying ownership.
- **Fix:** Add ownership checks after fetch; enforce via Firestore rules.

### 7. Firebase Error Messages Enable User Enumeration
- **Files:** `LoginScreen.tsx`, `RegisterScreen.tsx`
- Raw Firebase error messages like "no user record" are shown to users, revealing which emails are registered.
- **Fix:** Map error codes to generic messages ("Incorrect email or password").

### 8. Weak Password Policy (6 chars, client-side only)
- **File:** `RegisterScreen.tsx` (~line 55)
- Minimum 6 characters with no complexity requirements, enforced only on the client.
- **Fix:** Require 8+ chars with complexity. Configure Firebase Auth password policy.

### 9. Dead Code Silently Failing — Points Never Awarded for Notes
- **File:** `ScanNoteScreen.tsx` (~line 194)
- A `require()` inside try/catch imports `updateUser` but never calls it. Points are never awarded after saving a note. The empty `catch {}` hides this completely.
- **Fix:** Use the `updateUser` from the `useAuth()` hook and actually call it.

---

## Medium Findings

### 10. XSS Risk in Web Demo (`innerHTML` with unsanitized data)
- **Files:** `docs/js/pages/notes.js`, `home.js`, `friends.js`
- Template literals injected via `innerHTML` without escaping. Currently uses mock data, but the pattern is dangerous.

### 11. No Security Headers on Web Documentation
- No CSP, no `X-Frame-Options`, no SRI on external resources.

### 12. Predictable Firestore Document IDs
- Activity log IDs follow `{userId}_{YYYY-MM-DD}` — anyone who knows a UID can reconstruct document paths.

### 13. No Input Length Validation on Note Titles/Tags
- No max length on title or tag fields before writing to Firestore.

### 14. Quiz Answers Exposed Client-Side
- Correct answers are fetched with the quiz document, visible in memory before the user answers.

### 15. `subscription` Field Writable by Client = Privilege Escalation
- `updateUser()` accepts any partial `User` object including `subscription: 'premium'`.

---

## Low Findings

### 16. Missing `apiKeys.example.ts` Template
- `src/config/apiKeys.ts` is gitignored but no example file exists for new developers.

### 17. `console.error` Logs Sensitive Information
- Firebase error objects (which can contain API keys in URLs) are logged in full.

### 18. Support Email Hardcoded in Client Bundle
- `support@noteify.app` embedded in the app binary — target for spam/phishing.

### 19. No `npm audit` Process Configured
- No dependency security monitoring in place.
