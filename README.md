# CodeWith Vivek — Android App

> **Backend**: `https://codewithvivek.qzz.io`  
> **Telegram**: `@codewithvivekrobot` | `https://t.me/codewithvivekLMS`  
> **Package**: `com.codewithvivek.app`

---

## Quick Start (3 steps)

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (use Expo Go app to scan QR)
npx expo start

# 3. Build APK
bash build-apk.sh
```

---

## Build APK — Fastest Way (EAS Cloud, no Android Studio needed)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login with free Expo account (expo.dev)
eas login

# Build APK → get download link
eas build --platform android --profile preview
```

Takes ~10-15 min. EAS emails you a link to download the `.apk` directly.

---

## Build APK — Local (Android Studio)

```bash
# Step 1: Set Android SDK path
export ANDROID_HOME=$HOME/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/tools:$ANDROID_HOME/platform-tools

# Step 2: Generate native project
npx expo prebuild --platform android

# Step 3: Build APK
cd android && ./gradlew assembleRelease

# APK location:
# android/app/build/outputs/apk/release/app-release.apk

# Install on device
adb install android/app/build/outputs/apk/release/app-release.apk
```

---

## Environment Config

All env values are in `src/config/env.ts`:

| Key | Value |
|---|---|
| `BASE_URL` | `https://codewithvivek.qzz.io` |
| `APP_NAME` | `CODEWITH-VIVEK` |
| `TG_CHANNEL` | `https://t.me/codewithvivekLMS` |
| `TG_BOT_USERNAME` | `codewithvivekrobot` |
| `PW_API` | `https://api.penpencil.co/` |

To change the backend URL, edit **`src/config/env.ts`** → `BASE_URL`.

---

## File Structure

```
codewith-vivek-android/
├── App.tsx                      ← Entry point
├── app.json                     ← Expo config (package name, icons, etc.)
├── eas.json                     ← Build profiles (preview=APK, production=AAB)
├── build-apk.sh                 ← One-click build script
├── .env                         ← Public env vars
│
├── assets/
│   ├── icon.png                 ← Replace with your logo (1024×1024)
│   ├── splash.png               ← Replace with splash art (1284×2778)
│   └── adaptive-icon.png        ← Android adaptive icon (1024×1024)
│
└── src/
    ├── config/env.ts            ← ⭐ All env/config values here
    ├── theme/index.ts           ← Colors, fonts, spacing
    ├── services/api.ts          ← All API calls → codewithvivek.qzz.io
    ├── store/useStore.ts        ← Global state (Zustand)
    ├── navigation/index.tsx     ← App navigation
    ├── components/              ← Reusable UI components
    └── screens/
        ├── auth/                ← Onboarding + OTP Login
        ├── home/                ← Dashboard + Today's Schedule
        ├── batches/             ← Browse, My Batches, Detail, Subjects
        ├── watch/               ← Video player (DASH + YouTube)
        └── profile/             ← User profile + settings
```

---

## Screens Overview

| Screen | Route | Description |
|---|---|---|
| Onboarding | `/` first launch | Nothing OS styled intro |
| Login | `/auth` | Phone number → OTP verify |
| Home | Main tab | Today's classes, enrolled batches |
| Browse | Batches tab | All batches with search |
| My Batches | My tab | Enrolled batches |
| Batch Detail | Stack | Subjects list |
| Subject Detail | Stack | Topics + Videos/Notes/DPP tabs |
| Watch | Stack | DASH/YouTube embedded player |
| Profile | Tab | User info + logout + settings |

---

## Token Auth Flow

```
Phone OTP → Backend sets accessToken cookie
          → App intercepts Set-Cookie header
          → Saves token to SecureStore (hardware encrypted)
          → Injects Cookie: accessToken=... on every request
```

No plaintext token storage. No separate auth server needed.

---

*Made with ❤️ for CODEWITH-VIVEK*
