# How to Run Noteify

## Prerequisites

1. **Node.js** installed (version 18 or higher)
   - Download from https://nodejs.org/
2. **Expo Go** app on your phone
   - iOS: Download from App Store
   - Android: Download from Play Store

## Quick Start

Open a terminal in the `noteify` folder and run:

```bash
# 1. Install dependencies (first time only)
npm install

# 2. Start the development server
npm start
```

## API Key Setup (Required for OCR & Quiz Generation)

The app uses two external APIs. Without these keys, note scanning still works (images are saved) but text extraction and quiz generation are disabled.

### Step 1: Create the Config File

Copy and edit the API keys config file:

```
src/config/apiKeys.ts
```

This file is gitignored. It should contain:

```typescript
export const API_KEYS = {
  GOOGLE_CLOUD_VISION: 'your-google-cloud-vision-key-here',
  OPENAI: 'your-openai-key-here',
};
```

### Step 2: Get a Google Cloud Vision API Key (for OCR)

1. Go to https://console.cloud.google.com/
2. Create a project (or select an existing one)
3. Enable the **Cloud Vision API** under APIs & Services > Library
4. Go to APIs & Services > Credentials
5. Click "Create Credentials" > "API Key"
6. Copy the key into `apiKeys.ts`

### Step 3: Get an OpenAI API Key (for Quiz Generation)

1. Go to https://platform.openai.com/api-keys
2. Create a new secret key
3. Copy the key into `apiKeys.ts`

### How It Works

- If no keys are set (placeholder values), the app gracefully skips OCR and quiz generation
- Notes are still saved with images, just without extracted text
- The `isOCRConfigured()` and `isQuizConfigured()` functions check for real keys at runtime

## Viewing the App

After running `npm start`, you'll see a QR code in your terminal.

### On Your Phone (Recommended)
1. Make sure your phone and computer are on the **same Wi-Fi network**
2. Open the **Expo Go** app
3. **Scan the QR code** shown in the terminal
   - iOS: Use the camera app, then tap the notification
   - Android: Use the scanner inside Expo Go
4. The app will load on your phone

### On Android Emulator
1. Install **Android Studio** and set up an emulator
2. Start the emulator
3. Press `a` in the terminal

### On iOS Simulator (Mac Only)
1. Install **Xcode** from the Mac App Store
2. Press `i` in the terminal

### In Web Browser
1. Press `w` in the terminal
2. App opens at `http://localhost:8081`
   - Note: Some mobile-specific features may not work in browser

## Troubleshooting

### `npm start` doesn't work
Try running:
```bash
npx expo start
```

### QR code won't scan
- Make sure phone and computer are on the same Wi-Fi
- Try pressing `s` in terminal to switch to Expo Go mode
- Try using a tunnel: `npx expo start --tunnel`

### Dependency errors
```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npx expo start -c
```

### Firebase errors
- Make sure you've completed all Firebase setup steps (see 03-firebase-setup.md)
- Verify the config values in `src/services/firebase.ts` match your Firebase project
- Check that Authentication and Firestore are enabled in Firebase Console

### OCR/Quiz generation not working
- Check that `src/config/apiKeys.ts` exists with real API keys (not placeholder values)
- Verify your Google Cloud Vision API is enabled in the Google Cloud Console
- Verify your OpenAI API key has credits available
- Check the console logs for specific error messages

## Available Scripts

| Command | What It Does |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run web` | Start and open in browser |
