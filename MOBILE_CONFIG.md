# Atlas Todo - Mobile Configuration Guide

## App Configuration

### capacitor.config.json
Current production configuration for both platforms:

```json
{
  "appId": "com.saravana.atlastodo",
  "appName": "Atlas Todo",
  "webDir": "www",
  "version": "1.0.0",
  "server": {
    "url": "http://192.168.1.100:5173",
    "cleartext": true
  },
  "ios": {
    "limitsNavigationsToAppBoundDomains": true
  },
  "android": {
    "allowMixedContent": true
  },
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 3000,
      "autoHide": true,
      "fadeOutDuration": 1000,
      "androidSpin": true,
      "iosSpinnerStyle": "small",
      "spinColor": "#999999"
    }
  }
}
```

### Android Configuration

#### AndroidManifest.xml
Location: `android/app/src/main/AndroidManifest.xml`

**Default Permissions** (already set):
- INTERNET - Required for web app and Firebase
- ACCESS_NETWORK_STATE - Check connectivity

**Add Camera Permission** (if implementing photo capture):
```xml
<uses-permission android:name="android.permission.CAMERA" />
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

**Add Contacts Permission** (if implementing contact integration):
```xml
<uses-permission android:name="android.permission.READ_CONTACTS" />
```

#### Build Configuration
Location: `android/app/build.gradle`

Current setup:
- **compileSdk**: 34
- **minSdk**: 21 (Android 5.0)
- **targetSdk**: 34
- **Signing**: Configured during build

### iOS Configuration

#### Info.plist
Location: `ios/App/App/Info.plist`

**Default Keys** (Capacitor sets these):
- NSCameraUsageDescription - Camera access
- NSContactsUsageDescription - Contacts access
- NSPhotoLibraryUsageDescription - Photo library access
- NSPhotoLibraryAddUsageDescription - Save to photo library

**Add if using Camera**:
```xml
<key>NSCameraUsageDescription</key>
<string>Atlas Todo uses your camera to capture task photos</string>
<key>NSPhotoLibraryUsageDescription</key>
<string>Atlas Todo needs access to your photo library</string>
```

#### Deployment Target
Location: `ios/App/App.xcodeproj`

- **Deployment Target**: iOS 13.0
- **Swift Version**: 5.0+
- **Signing Team**: Set in Xcode before building

---

## Native Plugin Integration

### Splash Screen Plugin

The app includes `@capacitor/splash-screen` for custom splash screens.

**Configuration** (in capacitor.config.json):
```json
"SplashScreen": {
  "launchShowDuration": 3000,      // Show for 3 seconds
  "autoHide": true,                // Auto hide after duration
  "fadeOutDuration": 1000,         // Fade out duration
  "androidSpin": true,             // Show spinner on Android
  "iosSpinnerStyle": "small",      // Spinner size on iOS
  "spinColor": "#999999"           // Spinner color
}
```

**Usage in React**:
```javascript
import { SplashScreen } from '@capacitor/splash-screen';

// Hide splash screen
SplashScreen.hide();

// Show splash screen
SplashScreen.show({
  autoHide: false
});
```

### Enable Additional Plugins

**For Camera** (photo capture):
```bash
npm install @capacitor/camera --legacy-peer-deps
npm run sync
```

Add to capacitor.config.json:
```json
"plugins": {
  "Camera": {
    "permissions": ["camera", "photos"]
  }
}
```

**For File System** (local file access):
```bash
npm install @capacitor/filesystem --legacy-peer-deps
npm run sync
```

**For Geolocation** (location services):
```bash
npm install @capacitor/geolocation --legacy-peer-deps
npm run sync
```

---

## App Icons & Splash Screens

### Current Setup

Icons are located in:
- **Android**: `android/app/src/main/res/mipmap-*`
- **iOS**: `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

### Generate Custom Icons

1. **Prepare Source Image**:
   - Size: 1024x1024 pixels
   - Format: PNG
   - Safe area: 200-pixel margins from edge

2. **Generate with Online Tools**:
   - https://appicon.co/ - Upload PNG, download all sizes
   - Extract and place in respective directories

3. **Generate with @capacitor/assets** (on macOS):
   ```bash
   npm install -g @capacitor/assets
   capacitor-assets generate --app-name "Atlas Todo" \
     --app-icon-src ./icon.png \
     --splash-src ./splash.png
   ```

### Splash Screen Image

- **Size**: 2732 × 2732 pixels
- **Format**: PNG (transparent background supported)
- **Safe area**: Center 1200 × 1200 pixels
- **Locations**:
  - Android: `android/app/src/main/res/drawable/ic_cdv_splashscreen.png`
  - iOS: `ios/App/App/Assets.xcassets/Splash.imageset/`

---

## Signing & Keystore Management

### Android Keystore

**Create Keystore** (one-time):
```bash
# Windows (PowerShell or CMD)
keytool -genkey -v -keystore atlas-todo-release.keystore ^
  -keyalg RSA -keysize 2048 -validity 10000 ^
  -alias atlas-todo-key

# macOS/Linux
keytool -genkey -v -keystore atlas-todo-release.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias atlas-todo-key
```

**Prompts** (keep notes on these):
- Keystore password: [your-secure-password]
- Key password: [your-secure-password]
- CN (name): Your Name
- OU (org unit): Your Company
- O (org): Your Company
- L (locality): City
- S (state): State/Province
- C (country): US

**Backup Keystore**:
```bash
# Copy to secure location
copy atlas-todo-release.keystore backup-location\
```

**Use During Build**:
```bash
# In Android Studio GUI: Build > Generate Signed Bundle/APK
# Or command line (see BUILD_INSTRUCTIONS.md)
```

### iOS Certificates & Provisioning

**macOS Only**:

1. In Xcode:
   - Preferences → Accounts
   - Add Apple Developer account

2. Manage Certificates:
   - Click "Manage Certificates"
   - Create "iOS Distribution" (for App Store)
   - Create "iOS Development" (for testing)

3. Automatic Signing (Recommended):
   - In Xcode: Signing & Capabilities
   - Check "Automatically manage signing"
   - Select team
   - Xcode handles certificate and provisioning

4. Manual Signing (Advanced):
   - In Apple Developer Portal (developer.apple.com)
   - Create App ID matching `com.saravana.atlastodo`
   - Create provisioning profiles
   - Download certificates and import to Xcode Keychain

---

## Environment-Specific Configuration

### Development

**capacitor.config.json** (localhost):
```json
"server": {
  "url": "http://localhost:5173",
  "cleartext": true
}
```

Run:
```bash
npm run dev
npm run serve
```

App connects to dev server with hot reload.

### Production

**capacitor.config.json** (built app):
```json
// Remove "server" section or set to:
"server": {
  "url": "https://yourdomain.com"
}
```

Run:
```bash
npm run production
```

App uses built assets from `www/` folder.

---

## Performance Optimization

### Web Assets

Already optimized in build:
- Minified JavaScript and CSS
- Tree-shaking (unused code removed)
- Image optimization (if applicable)

### App Size

**Typical sizes**:
- Android APK: 15-25 MB
- iOS IPA: 20-30 MB

**Reduce further**:
1. Remove unused dependencies:
   ```bash
   npm prune
   ```

2. Check node_modules size:
   ```bash
   npm ls --depth=0
   ```

3. Profile web bundle:
   - Vite provides built-in analysis
   - Check for large dependencies

### Battery & Network

- Firebase optimized for mobile
- Lazy loading recommended
- Reduce polling frequency
- Cache where appropriate

---

## Firebase Integration

### Configuration Files

**Android**:
- `android/app/google-services.json` - Required, from Firebase Console

**iOS**:
- `ios/App/App/GoogleService-Info.plist` - Required, from Firebase Console

### Steps

1. Create Firebase project at console.firebase.google.com
2. Register Android app:
   - Package name: `com.saravana.atlastodo`
   - Download `google-services.json`
   - Place in `android/app/`

3. Register iOS app:
   - Bundle ID: `com.saravana.atlastodo`
   - Download `GoogleService-Info.plist`
   - Place in `ios/App/App/`

4. Rebuild and sync:
   ```bash
   npm run sync
   ```

---

## Continuous Integration / CD

### GitHub Actions Example

Create `.github/workflows/mobile-build.yml`:
```yaml
name: Mobile Build

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm install --legacy-peer-deps
      - run: npm run build
      - run: npm run sync
      - name: Upload Android APK
        uses: actions/upload-artifact@v3
        with:
          name: app-debug
          path: android/app/build/outputs/apk/debug/
```

---

**Document Version**: 1.0
**Project**: Atlas Todo
**Status**: Production Ready ✅
