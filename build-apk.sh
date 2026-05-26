#!/bin/bash
# ╔══════════════════════════════════════════════════════════════════╗
# ║         CodeWith Vivek — APK Build Script                       ║
# ║         Usage: bash build-apk.sh                                ║
# ╚══════════════════════════════════════════════════════════════════╝

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
WHITE='\033[1;37m'
NC='\033[0m' # No Color

echo ""
echo -e "${RED}  ██████╗ ██╗    ██╗${NC}"
echo -e "${WHITE}  ██╔════╝██║    ██║  CodeWith Vivek${NC}"
echo -e "${RED}  ██║     ██║ █╗ ██║  APK Builder${NC}"
echo -e "${WHITE}  ╚██████╗╚███╔███╔╝${NC}"
echo -e "${RED}   ╚═════╝ ╚══╝╚══╝   v1.0.0${NC}"
echo ""
echo -e "${CYAN}  Backend: https://codewithvivek.qzz.io${NC}"
echo ""

# ─── CHECK REQUIREMENTS ──────────────────────────────────────────────────────
echo -e "${YELLOW}[1/5] Checking requirements...${NC}"

if ! command -v node &> /dev/null; then
  echo -e "${RED}✗ Node.js not found. Install from https://nodejs.org${NC}"; exit 1
fi
echo -e "${GREEN}✓ Node.js $(node --version)${NC}"

if ! command -v npm &> /dev/null; then
  echo -e "${RED}✗ npm not found.${NC}"; exit 1
fi
echo -e "${GREEN}✓ npm $(npm --version)${NC}"

# ─── INSTALL DEPS ─────────────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}[2/5] Installing dependencies...${NC}"
npm install --legacy-peer-deps
echo -e "${GREEN}✓ Dependencies installed${NC}"

# ─── CHOOSE BUILD METHOD ──────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}[3/5] Choose build method:${NC}"
echo ""
echo -e "  ${WHITE}1)${NC} EAS Cloud Build (Recommended — no Android Studio needed)"
echo -e "     Free Expo account required • Builds in cloud • ~10-15 min"
echo ""
echo -e "  ${WHITE}2)${NC} Local Build (Requires Android Studio + SDK)"
echo -e "     Faster after first build • Full control"
echo ""
read -p "  Enter choice (1 or 2): " choice

if [ "$choice" = "1" ]; then
  # ─── EAS CLOUD BUILD ──────────────────────────────────────────────
  echo ""
  echo -e "${YELLOW}[4/5] Setting up EAS...${NC}"
  
  if ! command -v eas &> /dev/null; then
    echo -e "${CYAN}Installing EAS CLI...${NC}"
    npm install -g eas-cli
  fi
  echo -e "${GREEN}✓ EAS CLI ready${NC}"
  
  echo ""
  echo -e "${YELLOW}[5/5] Starting EAS Build...${NC}"
  echo -e "${CYAN}You may be prompted to log in with your Expo account.${NC}"
  echo -e "${CYAN}(Free account at https://expo.dev)${NC}"
  echo ""
  
  # Init project if needed
  if ! grep -q "your-eas-project-id" app.json 2>/dev/null; then
    eas init --id $(cat app.json | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('expo',{}).get('extra',{}).get('eas',{}).get('projectId',''))" 2>/dev/null) 2>/dev/null || eas init
  fi
  
  echo -e "${WHITE}Building APK (preview profile)...${NC}"
  eas build --platform android --profile preview
  
  echo ""
  echo -e "${GREEN}╔══════════════════════════════════════════════╗${NC}"
  echo -e "${GREEN}║  ✓ Build submitted to EAS cloud!             ║${NC}"
  echo -e "${GREEN}║  Check https://expo.dev for download link.   ║${NC}"
  echo -e "${GREEN}╚══════════════════════════════════════════════╝${NC}"

elif [ "$choice" = "2" ]; then
  # ─── LOCAL BUILD ───────────────────────────────────────────────────
  echo ""
  echo -e "${YELLOW}[4/5] Checking Android SDK...${NC}"
  
  if [ -z "$ANDROID_HOME" ]; then
    echo -e "${RED}✗ ANDROID_HOME not set.${NC}"
    echo -e "${CYAN}Set it: export ANDROID_HOME=\$HOME/Android/Sdk${NC}"
    echo -e "${CYAN}Then add to PATH: export PATH=\$PATH:\$ANDROID_HOME/tools:\$ANDROID_HOME/platform-tools${NC}"
    exit 1
  fi
  echo -e "${GREEN}✓ Android SDK at $ANDROID_HOME${NC}"
  
  # Prebuild if android/ doesn't exist
  if [ ! -d "android" ]; then
    echo ""
    echo -e "${YELLOW}Generating native Android project...${NC}"
    npx expo prebuild --platform android --no-install
  fi
  
  echo ""
  echo -e "${YELLOW}[5/5] Building Release APK...${NC}"
  cd android
  chmod +x gradlew
  ./gradlew assembleRelease
  
  APK_PATH="app/build/outputs/apk/release/app-release.apk"
  if [ -f "$APK_PATH" ]; then
    APK_SIZE=$(du -sh "$APK_PATH" | cut -f1)
    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║  ✓ APK Built Successfully!                       ║${NC}"
    echo -e "${GREEN}║                                                  ║${NC}"
    echo -e "${GREEN}║  📦 File: android/app/build/outputs/apk/release/ ║${NC}"
    echo -e "${GREEN}║     app-release.apk  ($APK_SIZE)                   ║${NC}"
    echo -e "${GREEN}║                                                  ║${NC}"
    echo -e "${GREEN}║  Install: adb install $APK_PATH    ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════╝${NC}"
  else
    echo -e "${RED}✗ APK not found. Check build errors above.${NC}"
    exit 1
  fi
else
  echo -e "${RED}Invalid choice. Run the script again.${NC}"
  exit 1
fi
