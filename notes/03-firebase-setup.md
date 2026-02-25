# Firebase Setup Guide

## What is Firebase?

Firebase is Google's Backend-as-a-Service (BaaS) platform. Instead of building your own servers, databases, and authentication systems from scratch, Firebase gives you these ready-made so you can focus on building the app itself.

### Services Used in Noteify

| Service | What It Does | Used For |
|---------|-------------|----------|
| **Authentication** | Manages user accounts, login, signup | User login/register with email & password |
| **Cloud Firestore** | NoSQL document database | Storing user data, notes, quizzes, progress |
| **Cloud Storage** | File storage | Scanned note images, profile pictures |

### How Firebase Works in the App

The app talks to Firebase through the SDK configured in `src/services/firebase.ts`. When a user signs up, Firebase Authentication creates their account. Their profile data gets saved to Firestore. When they scan notes, images go to Cloud Storage.

---

## Setup Steps (Already Completed)

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Name it (our project: `noteify-5e783`)
4. Enable/disable Google Analytics
5. Click "Create project"

### Step 2: Add Web App
1. Project settings (gear icon) > "Your apps"
2. Click web icon (`</>`)
3. Register app with nickname
4. Copy the firebaseConfig object

### Step 3: Add Config to App
The config was pasted into `src/services/firebase.ts`:

```typescript
const firebaseConfig = {
  apiKey: 'AIzaSyAoPgNqVEbZ6GzTQHfd5pP6iE9vVtVlMJw',
  authDomain: 'noteify-5e783.firebaseapp.com',
  projectId: 'noteify-5e783',
  storageBucket: 'noteify-5e783.firebasestorage.app',
  messagingSenderId: '213726495617',
  appId: '1:213726495617:web:85384893ee0e7c5e435e80',
};
```

### Step 4: Enable Authentication
1. Firebase Console > left sidebar > **Build** > **Authentication**
2. Click "Get started"
3. **Sign-in method** tab
4. Click **Email/Password**
5. Toggle the first switch to **Enable**
6. Click **Save**

### Step 5: Set Up Firestore Database
1. Firebase Console > left sidebar > **Build** > **Firestore Database**
2. Click **Create database**
3. If you see "Standard" as the only option, select it and click **Next**
4. Choose a region closest to your users
5. Click **Create Database**
6. Go to the **Rules** tab and replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

7. Click **Publish**

**Note:** The `if true` rule allows anyone to read/write data. This is only for development. Before launching publicly, update to proper security rules (see below).

### Step 6: Set Up Storage (Optional for now)
1. Firebase Console > **Storage**
2. Click "Get started"
3. Select standard and choose region
4. Click "Done"

---

## Security Rules for Production

When ready to launch, replace the Firestore rules with:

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

    // Quizzes - prebuilt ones are public, user-created are private
    match /quizzes/{quizId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null &&
        resource.data.userId == request.auth.uid;
    }

    // Quiz results belong to users
    match /quizResults/{resultId} {
      allow read, write: if request.auth != null &&
        resource.data.userId == request.auth.uid;
    }

    // Study plans belong to users
    match /studyPlans/{planId} {
      allow read, write: if request.auth != null &&
        resource.data.userId == request.auth.uid;
    }

    // Activity logs belong to users
    match /activityLog/{logId} {
      allow read, write: if request.auth != null &&
        resource.data.userId == request.auth.uid;
    }
  }
}
```

---

## Firestore Data Structure

The database will organize data in these collections:

```
firestore/
├── users/                        (one document per user)
│   └── {userId}/
│       ├── uid
│       ├── email
│       ├── displayName
│       ├── photoURL
│       ├── subscription: "free" | "premium"
│       ├── currentStreak
│       ├── totalPoints
│       ├── level
│       ├── gems
│       ├── notesCount
│       └── createdAt
│
├── notes/                        (one document per scanned note)
│   └── {noteId}/
│       ├── userId
│       ├── title
│       ├── imageUrl
│       ├── extractedText          ← populated by OCR service
│       ├── subject
│       ├── analyzedLevel
│       ├── tags[]
│       ├── processingStatus: "uploading" | "processing" | "ready" | "failed"
│       ├── createdAt
│       └── updatedAt
│
├── quizzes/                      (auto-generated from notes)
│   └── {quizId}/
│       ├── userId
│       ├── noteId                 ← links to source note
│       ├── title
│       ├── description
│       ├── subject
│       ├── difficulty
│       ├── questions: QuizQuestion[]
│       ├── isPrebuilt
│       ├── estimatedTime
│       ├── timesCompleted
│       └── createdAt
│
├── quizResults/                  (one per quiz attempt)
│   └── {resultId}/
│       ├── userId
│       ├── quizId
│       ├── quizTitle
│       ├── score
│       ├── totalQuestions
│       ├── correctAnswers
│       ├── accuracy
│       ├── answers[]              ← per-question detail
│       ├── completedAt
│       ├── timeSpent
│       └── pointsEarned
│
├── studyPlans/                   (one per subject per user)
│   └── {planId}/
│       ├── userId
│       ├── subject
│       ├── noteIds[]              ← all notes for this subject
│       ├── masteryLevel
│       ├── nextReviewDate
│       ├── repetitions            ← SM-2 param
│       ├── easeFactor             ← SM-2 param
│       ├── interval               ← SM-2 param (days)
│       ├── createdAt
│       └── lastStudied
│
└── activityLog/                  (one per user per day)
    └── {userId}_{YYYY-MM-DD}/
        ├── userId
        ├── date: "YYYY-MM-DD"
        ├── minutesStudied
        ├── quizzesTaken
        ├── notesScanned
        └── pointsEarned
```
