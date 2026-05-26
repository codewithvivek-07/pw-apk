# CodeWith-Vivek Android App

## Complete React Native + Expo Setup & Build Guide

---

## Project Overview

| Property | Value |
|---|---|
| **App Name** | CodeWith Vivek |
| **Package** | `com.codewithvivek.app` |
| **Framework** | React Native + Expo SDK 51 |
| **Language** | TypeScript |
| **Theme** | Nothing OS — Black/White/Red |
| **Backend** | Your existing Next.js deployment |

---

## Folder Structure

```
codewith-vivek-android/
├── App.tsx                         ← Root entry point
├── app.json                        ← Expo config
├── eas.json                        ← EAS Build profiles (APK/AAB)
├── package.json
├── tsconfig.json
├── babel.config.js
├── metro.config.js                 ← Path alias @/ → src/
│
├── assets/
│   ├── icon.png                    ← App icon (1024×1024)
│   ├── splash.png                  ← Splash screen (1284×2778)
│   └── adaptive-icon.png           ← Android adaptive icon (1024×1024)
│
└── src/
    ├── theme/
    │   └── index.ts                ← Colors, Typography, Spacing, Radius
    │
    ├── services/
    │   └── api.ts                  ← All API calls (mirrors Next.js APIs)
    │
    ├── store/
    │   └── useStore.ts             ← Zustand global state
    │
    ├── navigation/
    │   └── index.tsx               ← Stack + Bottom Tab navigator
    │
    ├── components/
    │   ├── common/index.tsx        ← GlassCard, Button, Chip, EmptyState
    │   ├── skeletons/index.tsx     ← Shimmer skeleton loaders
    │   ├── BatchCard.tsx           ← Batch card component
    │   └── LiveClassCard.tsx       ← Today's class card
    │
    └── screens/
        ├── auth/
        │   ├── OnboardingScreen.tsx ← App intro / first-launch screen
        │   └── LoginScreen.tsx      ← Phone OTP login
        ├── home/
        │   └── HomeScreen.tsx       ← Dashboard: schedule + my batches
        ├── batches/
        │   ├── BatchesScreen.tsx    ← Browse + search all batches
        │   ├── MyBatchesScreen.tsx  ← Enrolled batches
        │   ├── BatchDetailScreen.tsx ← Subjects list for a batch
        │   └── SubjectDetailScreen.tsx ← Topics + Videos/Notes/DPP tabs
        ├── watch/
        │   └── WatchScreen.tsx      ← Embedded DASH/YouTube player
        └── profile/
            └── ProfileScreen.tsx    ← User info + settings + logout
```

---

## Step 1 — Prerequisites

Install these on your machine:

```bash
# Node.js (LTS) — https://nodejs.org
node --version   # Must be >= 18

# Git
git --version

# Expo CLI (global)
npm install -g expo-cli

# EAS CLI (for APK builds)
npm install -g eas-cli

# Android Studio (for local builds)
# Download from https://developer.android.com/studio
# Configure ANDROID_HOME in your environment
```

---

## Step 2 — Clone / Set Up the Project

```bash
# Navigate to the project folder
cd codewith-vivek-android

# Install all dependencies
npm install

# Verify setup
npx expo doctor
```

---

## Step 3 — Configure Your Backend URL

Edit `src/services/api.ts` — change this line to your deployed URL:

```ts
export const BASE_URL = 'https://YOUR-DEPLOYED-SITE.vercel.app';
```

> **Important**: The app communicates with your existing Next.js backend.
> The backend handles all MongoDB, JWT, PW API calls — unchanged.

---

## Step 4 — Add App Assets

Create/replace these files in the `assets/` folder:

| File | Size | Purpose |
|---|---|---|
| `icon.png` | 1024×1024 px | App icon (Play Store + launcher) |
| `splash.png` | 1284×2778 px | Splash screen (white/dark bg) |
| `adaptive-icon.png` | 1024×1024 px | Android adaptive icon foreground |

**Quick placeholders** (use any solid-color PNG for now):
```bash
# On Linux/Mac — create simple placeholder PNGs
npx expo install expo-asset
# Or download a placeholder from https://via.placeholder.com/1024
```

---

## Step 5 — Run Locally on Android

### Option A: Expo Go (instant preview)
```bash
npx expo start
# Scan the QR code with the Expo Go app on your Android device
```

### Option B: USB Debug (real device)
```bash
# Enable Developer Options on phone → USB Debugging
adb devices   # Verify device is listed

npx expo run:android
# This builds a dev APK and installs it on your device
```

### Option C: Android Emulator
```bash
# Start emulator from Android Studio first
npx expo start --android
```

---

## Step 6 — Build Release APK (3 Methods)

### Method 1: EAS Build (Recommended — cloud build, no Android Studio needed)

```bash
# Login to your Expo account (free)
eas login

# Initialize EAS project (first time only)
eas init

# Build APK for internal testing
eas build --platform android --profile preview

# When done, EAS gives you a download link for the .apk file
```

### Method 2: Local APK Build (requires Android Studio)

```bash
# Generate native Android project
npx expo prebuild --platform android

# Navigate to android folder
cd android

# Build release APK
./gradlew assembleRelease

# Output: android/app/build/outputs/apk/release/app-release.apk
```

### Method 3: APK via Expo Go + expo-dev-client

```bash
# Install dev client
npx expo install expo-dev-client

# Build development APK (installable, faster)
eas build --platform android --profile development
```

---

## Step 7 — Sign Your APK (For Release)

```bash
# Generate keystore (one-time)
keytool -genkey -v \
  -keystore codewith-vivek.keystore \
  -alias codewith-vivek \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000

# Add to eas.json or android/app/build.gradle
# EAS handles signing automatically if you use eas build
```

---

## Step 8 — Update app.json for Your Branding

```json
{
  "expo": {
    "name": "CodeWith Vivek",
    "slug": "codewith-vivek",
    "android": {
      "package": "com.codewithvivek.app",
      "versionCode": 1
    },
    "extra": {
      "eas": {
        "projectId": "YOUR-EAS-PROJECT-ID"
      }
    }
  }
}
```

---

## Environment & Token Flow

The app uses **SecureStore** (encrypted hardware-backed storage) for tokens:

```
User logs in → OTP verified → Backend sets accessToken cookie
                           → App extracts from Set-Cookie header
                           → Saves to SecureStore
                           → All subsequent API calls inject Cookie header
```

No tokens are stored in plain text. All API calls go through your own backend proxy — no direct PW API calls from the app.

---

## Feature Map: Web → Android

| Web Page | Android Screen |
|---|---|
| `/` (Landing) | Onboarding Screen |
| `/auth` | Login Screen (phone OTP) |
| `/study` | Home Dashboard |
| `/study/batches` | Browse Batches Screen |
| `/study/mybatches` | My Batches Screen |
| `/study/batches/[id]` | Batch Detail (Subjects) |
| `/study/batches/[id]/subjects/[id]` | Subject Detail (Topics+Tabs) |
| `/watch` | Watch Screen (DASH/YouTube) |
| `/profile` (new) | Profile + Settings Screen |

---

## Performance Optimizations Applied

1. **Image caching** — `cache: 'force-cache'` on all Image components
2. **Skeleton loaders** — Prevents layout shift, shimmer animations
3. **FlatList** — Virtualized lists everywhere (no ScrollView for long lists)
4. **Zustand** — Minimal re-renders, only components that need state update
5. **Debounced search** — 350ms debounce prevents API spam
6. **SecureStore** — Async token reads on startup, not blocking render
7. **Reanimated** — All animations run on native thread, no JS bridge stutter
8. **Lazy loading** — Batch details and subject content load on demand

---

## Troubleshooting

### "Metro bundler can't resolve @/"
```bash
# Ensure metro.config.js exists with alias config
# AND tsconfig.json has: "paths": { "@/*": ["./src/*"] }
```

### "Network request failed" (API calls)
```bash
# Check BASE_URL in src/services/api.ts
# Ensure your Next.js backend is deployed and accessible
# Check CORS — add your app's domain if needed
```

### "Token not persisting between sessions"
```bash
# Check expo-secure-store is installed: npm ls expo-secure-store
# Verify the interceptor in api.ts is saving the Set-Cookie header
```

### Build fails on EAS
```bash
# Clear cache and retry
eas build --platform android --profile preview --clear-cache
```

### Video not playing (DRM)
- PenPencil DRM videos use DASH.js in a WebView
- Ensure `allowsFullscreenVideo` and `javaScriptEnabled` are true on WebView
- The `buildDashPlayerHTML` function in WatchScreen loads DASH.js from CDN

---

## Dependencies Reference

```json
{
  "expo": "~51.0.28",
  "react-native": "0.74.5",
  "react-native-reanimated": "~3.10.1",
  "react-native-gesture-handler": "~2.17.1",
  "react-native-webview": "13.8.6",
  "expo-secure-store": "~13.0.2",
  "expo-blur": "~13.0.2",
  "expo-haptics": "~13.0.1",
  "expo-linear-gradient": "~13.0.2",
  "expo-splash-screen": "~0.27.5",
  "zustand": "^4.5.5",
  "axios": "^1.7.7",
  "date-fns": "^3.6.0"
}
```

---

## Build Commands Quick Reference

```bash
npm start                    # Start Expo dev server
npm run android              # Run on Android device/emulator
eas build --platform android --profile preview   # Build APK (cloud)
eas build --platform android --profile production # Build AAB for Play Store
npx expo prebuild            # Generate native android/ folder
cd android && ./gradlew assembleRelease           # Local APK build
```

---

*Built for codewith-vivek — Nothing OS inspired, premium Android experience*
