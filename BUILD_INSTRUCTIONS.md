# Atlas Todo - Mobile App Build Instructions

This guide provides complete instructions for building, testing, and deploying Atlas Todo as native Android and iOS apps using Capacitor.

## Project Configuration

- **App Name**: Atlas Todo
- **App ID**: com.saravana.atlastodo
- **Version**: 1.0.0
- **Framework**: React + Capacitor
- **Platforms**: Android & iOS

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Initial Setup](#initial-setup)
3. [Android Build](#android-build)
4. [iOS Build](#ios-build)
5. [Testing & Deployment](#testing--deployment)
6. [Troubleshooting](#troubleshooting)
7. [Production Release](#production-release)

---

## Prerequisites

### For All Platforms
- Node.js 16+ and npm
- Git
- Capacitor CLI: `npm install -g @capacitor/cli`

### For Android
- Java Development Kit (JDK) 11+
- Android SDK (API level 28+)
- Android Studio (recommended)
- Environment variables:
  - `JAVA_HOME` → JDK installation path
  - `ANDROID_HOME` → Android SDK path
  - Add `%ANDROID_HOME%\platform-tools` to PATH

### For iOS (macOS required)
- macOS 12+
- Xcode 14+
- CocoaPods: `sudo gem install cocoapods`
- iOS Deployment Target: 13.0+

---

## Initial Setup

### 1. Install Dependencies
```bash
cd C:\Users\Saravana\AppData\Local\agy\bin\todo-app
npm install --legacy-peer-deps
```

### 2. Build Web Assets
```bash
npm run build
```

This generates optimized web files in the `www/` folder. Output:
- `www/index.html` - Main HTML file
- `www/assets/` - JS and CSS bundles

### 3. Sync Platforms
```bash
npm run sync
```

This:
- Copies web assets to both platforms
- Updates Capacitor configuration
- Installs platform-specific dependencies

**Expected output**: Both `android/` and `ios/` folders updated with latest web code.

---

## Android Build

### Setup

1. **Verify Android SDK**:
   ```bash
   # Check if sdkmanager is available
   %ANDROID_HOME%\cmdline-tools\latest\bin\sdkmanager --list
   ```

2. **Update Android Project**:
   ```bash
   npm run build:android
   ```

### Build with Android Studio

#### Debug Build (Testing)
```bash
# Open Android Studio
npm run open:android
```

Then in Android Studio:
1. Wait for Gradle sync to complete
2. Click "Run" (▶) or press Shift+F10
3. Select target emulator or physical device
4. APK builds and installs automatically

#### Release Build (Production)
1. In Android Studio: `Build` → `Generate Signed Bundle / APK`
2. Select "APK"
3. Click Next
4. Key store path: Create new or use existing
   - **File name**: `atlas-todo-release.keystore`
   - **Password**: [Set secure password]
   - **Key alias**: `atlas-todo-key`
   - **Key password**: [Match keystore password or create new]
5. Build type: Select "Release"
6. Click Finish
7. APK generated at: `android/app/release/app-release.apk`

**Save keystore file securely** - needed for future updates!

### Build from Command Line (Gradle)

```bash
# Debug APK
cd android
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk

# Release APK (requires keystore)
./gradlew assembleRelease \
  -Pandroid.injected.signing.store.file=path/to/atlas-todo-release.keystore \
  -Pandroid.injected.signing.store.password=PASSWORD \
  -Pandroid.injected.signing.key.alias=atlas-todo-key \
  -Pandroid.injected.signing.key.password=PASSWORD
# Output: android/app/build/outputs/apk/release/app-release.apk
```

### Test APK on Device

```bash
# List connected devices
adb devices

# Install APK on specific device
adb -s DEVICE_ID install app-debug.apk

# Or let Android Studio handle it (easier)
```

---

## iOS Build

### Setup (macOS required)

1. **Install iOS Platform** (on macOS):
   ```bash
   npm run sync:ios
   ```

2. **Install Pod Dependencies**:
   ```bash
   cd ios/App
   pod install
   cd ../..
   ```

### Build with Xcode

#### Open Xcode Project
```bash
npm run open:ios
```

#### Debug Build (Testing)
1. Xcode opens with `ios/App/App.xcworkspace`
2. Select target: "App" (top-left)
3. Select device: Physical device or simulator
4. Click Play (▶) to build and run
5. App launches on device/simulator

#### Release Build (Production)
1. In Xcode: `Product` → `Archive`
2. Select distribution method (App Store, AdHoc, Enterprise)
3. Configure signing certificate:
   - Xcode: Settings → Accounts
   - Add Apple ID with developer account
   - Create signing certificate if needed
4. Create provisioning profile (Certificates, IDs & Profiles)
5. Complete the archive process
6. Click "Distribute App" and follow App Store Connect flow
7. IPA generated and uploaded to App Store Connect

**Note**: Building IPA on Windows requires a Mac build server or CI/CD pipeline.

### Build from Command Line (xcodebuild on macOS)

```bash
# Debug
cd ios/App
xcodebuild -workspace App.xcworkspace \
  -scheme App \
  -configuration Debug \
  -destination generic/platform=iOS \
  build

# Release (requires signing)
xcodebuild -workspace App.xcworkspace \
  -scheme App \
  -configuration Release \
  -destination generic/platform=iOS \
  -allowProvisioningUpdates \
  -exportArchive \
  -archivePath App.xcarchive \
  -exportOptionsPlist ExportOptions.plist \
  -exportPath ./build
```

---

## Testing & Deployment

### Android Testing

#### On Emulator
```bash
# Start Android emulator from Android Studio or:
%ANDROID_HOME%\emulator\emulator -avd Pixel_4_API_31 &

# Wait for emulator to boot (2-3 min)
adb wait-for-device

# Install and run
npm run build:android
npm run open:android
# Build and install from Android Studio
```

#### On Physical Device
1. Enable Developer Mode:
   - Settings → About Phone → tap Build Number 7 times
   - Settings → Developer Options → enable USB Debugging
2. Connect USB cable to computer
3. Authorize debugging on device
4. Run:
   ```bash
   adb devices  # Verify device appears
   npm run build:android
   npm run open:android
   # Build and install from Android Studio
   ```

#### Manual Testing Checklist
- [ ] App launches without crash
- [ ] Todo list displays
- [ ] Can create new todo
- [ ] Can mark todo complete
- [ ] Can delete todo
- [ ] Firebase sync works
- [ ] Offline mode works (if implemented)
- [ ] Navigation works
- [ ] Splash screen displays

### iOS Testing

#### On Simulator (macOS)
```bash
# From ios/App in Xcode:
# Select Simulator (e.g., iPhone 14)
# Press Play (▶) or Cmd+R
# App launches in simulator
```

#### On Physical Device (macOS)
1. In Xcode: Window → Devices and Simulators
2. Connect iPhone via USB
3. Trust the computer on device
4. Select device in Xcode
5. Press Play (▶) to build and run

#### Manual Testing Checklist
- [ ] App launches without crash
- [ ] Todo list displays
- [ ] Can create new todo
- [ ] Can mark todo complete
- [ ] Can delete todo
- [ ] Firebase sync works
- [ ] Offline mode works (if implemented)
- [ ] Touch gestures responsive
- [ ] Safe area handled (notch, home indicator)

---

## Troubleshooting

### Common Issues

#### Android Build Fails with "gradle not found"
```bash
# Solution: Update gradle wrapper
cd android
./gradlew wrapper --gradle-version 8.0
cd ..
npm run build:android
```

#### Android Build - Java version mismatch
```bash
# Set JAVA_HOME to JDK 11+
# Windows:
set JAVA_HOME=C:\Program Files\Java\jdk-11.0.xx
# Or on Ubuntu/Mac:
export JAVA_HOME=/usr/libexec/java_home -v 11
```

#### iOS Pod Install Fails
```bash
# Solution: Clear and reinstall
cd ios/App
rm -rf Pods Podfile.lock
pod repo update
pod install
cd ../..
```

#### Web Assets Not Updating
```bash
# Rebuild and sync
npm run build
npm run sync
# Or individual platforms:
npm run sync:android
npm run sync:ios
```

#### Splash Screen Not Showing
1. Verify `capacitor.config.json` has SplashScreen plugin config
2. Rebuild: `npm run build && npm run sync`
3. Check app icons exist in platform directories

#### Firebase Issues
- Verify `google-services.json` (Android) in `android/app/`
- Verify `GoogleService-Info.plist` (iOS) in `ios/App/App/`
- Check firebaserc configuration
- Rebuild and sync if files modified

### Debug Tips

#### Enable Verbose Logging
```bash
# Android
adb logcat | grep "Atlas"

# iOS (in Xcode console)
# Set log level in Console.app
```

#### Clear Build Cache
```bash
# Android
cd android
./gradlew clean
cd ..

# iOS
cd ios/App
xcodebuild clean
cd ../..
```

#### Hot Reload for Development
```bash
npm run dev
# In browser: http://localhost:5173
# Changes reload instantly
```

---

## Production Release

### Pre-Release Checklist

- [ ] Version updated in `package.json` and `capacitor.config.json`
- [ ] All features tested thoroughly
- [ ] Performance optimized (`npm run build` includes optimizations)
- [ ] Splash screen and app icons finalized
- [ ] Firebase security rules reviewed
- [ ] Privacy policy and terms in app
- [ ] Contact/support info available

### Android Play Store Release

1. **Create Signing Configuration**:
   - Build release APK (see Android Release Build above)
   - Keep keystore file secure and backed up

2. **Prepare Google Play Store**:
   - Create Google Play Console account
   - Register app bundle ID: `com.saravana.atlastodo`
   - Fill app details, screenshots, description

3. **Upload**:
   - Go to Release Management → Production
   - Upload signed APK/AAB
   - Set version code and name
   - Add release notes
   - Submit for review (24-48 hours)

### iOS App Store Release

1. **Prepare Apple Developer Account**:
   - Must have active subscription ($99/year)
   - Enroll in App Store Connect
   - Create App ID: `com.saravana.atlastodo`

2. **Create Distribution Certificate**:
   - In Xcode: Preferences → Accounts
   - Manage Certificates
   - Create "iOS Distribution" certificate
   - Create provisioning profile matching app ID

3. **Archive and Upload**:
   - Xcode: Product → Archive
   - Click "Distribute App"
   - Select "App Store Connect"
   - Complete signing and upload
   - Fill app details in App Store Connect
   - Submit for review (24-48 hours)

### Update Existing Release

**Android**:
- Increment `version` in `package.json`
- Build new signed APK
- Upload to Play Store
- Current APK continues working; users get auto-update notification

**iOS**:
- Increment version and build number
- Create new archive
- Upload to App Store Connect
- Users get update notification; updates handled automatically

---

## Scripts Reference

```bash
# Build web assets
npm run build

# Build Android
npm run build:android           # Sync to Android
npm run build:android:debug     # Debug APK
npm run build:android:release   # Guide for release APK

# Build iOS
npm run build:ios               # Sync to iOS
npm run build:ios:release       # Guide for release IPA

# Sync platforms
npm run sync                    # Both platforms
npm run sync:android            # Android only
npm run sync:ios                # iOS only

# Open in IDE
npm run open:android            # Open Android Studio
npm run open:ios                # Open Xcode

# Development
npm run dev                     # Dev server (http://localhost:5173)
npm run serve                   # Capacitor live reload

# Production
npm run production              # Build web + sync both platforms
```

---

## Support & Resources

- **Capacitor Docs**: https://capacitorjs.com/docs
- **Android Studio**: https://developer.android.com/studio
- **Xcode**: https://developer.apple.com/xcode/
- **Firebase Docs**: https://firebase.google.com/docs
- **React Docs**: https://react.dev

---

## Quick Start Commands

```bash
# Windows: Initial Setup
cd C:\Users\Saravana\AppData\Local\agy\bin\todo-app
npm install --legacy-peer-deps
npm run build
npm run sync

# Android: One-Command Build
npm run build:android

# iOS: One-Command Setup (on macOS)
npm run build:ios

# Production: Update Both Platforms
npm run production
```

---

**Generated**: 2026-07-01
**Project**: Atlas Todo v1.0.0
**Status**: Production Ready ✅
