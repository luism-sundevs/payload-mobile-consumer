# Maestro E2E Tests

Mobile end-to-end automation for Casa Maiz consumer app on Android (primary) and iOS (documented strategy).

## Platform Support

### Android (Primary — Windows/macOS/Linux)

**Requirements:**
- Android SDK / emulator
- Maestro CLI (`brew install maestro` on macOS, see [maestro.mobile.dev](https://maestro.mobile.dev))

**Setup:**

```bash
# 1. Start Android emulator (or use device)
emulator -avd Pixel_4_API_33 &

# 2. Wait for boot (check via `adb devices`)
adb devices

# 3. Build and install app
cd ../..
npm run build:android  # or `eas build` for live APK

# 4. Run Maestro flows
npx tsx e2e/maestro/index.ts
```

**Run specific flow:**

```bash
npx tsx e2e/maestro/index.ts --flow flows/home-menu.yaml
```

**Outputs:**
- JUnit XML: `reports/e2e/maestro/junit-results.xml`
- Screenshots: `reports/e2e/maestro/screenshots/`
- Logs: `reports/e2e/maestro/logs/`
- Video: `reports/e2e/maestro/video.mp4` (on failure)

---

## iOS (Secondary — Documented Strategy, macOS Required)

On macOS, the **same flows run identically** on iOS Simulator:

```bash
# 1. Start iOS Simulator
open /Applications/Xcode.app/Contents/Developer/Applications/Simulator.app

# 2. Build for simulator
npm run build:ios:simulator

# 3. Run Maestro flows (Maestro auto-detects iOS)
npx tsx e2e/maestro/index.ts --emulator "iPhone 14 Pro"
```

**Key differences:**
- Use `--emulator "iPhone 14 Pro"` (or device name from Simulator)
- Navigation gestures may differ (iOS uses swipe-back; Android uses hardware back button)
- Test assertions remain identical (Maestro abstracts platform differences)

---

## Flow Descriptions

### D1-D2: Home → Menu Navigation (CMS-driven)

**File:** `flows/home-menu.yaml`

**Journey:**
1. Boot app → wait for home screen
2. Tap "Menu" link (CMS-controlled)
3. Assert navigation to menu screen
4. Verify menu items visible
5. Tap back → return to home

**Risk Coverage:**
- D1: Invalid CMS link → app doesn't crash
- D2: Deep link navigation works
- Navigation state preserved

---

### F2: Network Degradation (Offline Boot)

**File:** `flows/offline-recovery.yaml`

**Journey:**
1. Boot app with no network (intercepted)
2. Assert "Offline content" banner appears
3. Restore network
4. Tap "Retry" button
5. Assert content loads

**Risk Coverage:**
- F2: Offline launch w/o cache → shows offline state (not blank)
- Cache recovery works
- Retry flow functional

---

### H2: Android Back Gesture

**File:** `flows/back-gesture.yaml`

**Journey:**
1. Boot app on home
2. Tap navigation link (e.g., Menu)
3. Press Android hardware back button
4. Assert back to home (nav stack correct)
5. Press back again → exit app

**Risk Coverage:**
- H2: Android back gesture maintains nav stack
- Back doesn't skip screens or crash
- Platform-specific behavior works

---

## Test IDs & Selectors

All app screens use predictable `testID` attributes (set in React Native):

```
Home screen:    testID="cms-page-home"
Menu screen:    testID="cms-page-menu"
Menu link:      testID="nav-link-menu"
Retry button:   testID="retry-offline-content"
Offline banner: testID="offline-content-banner"
Back button:    testID="nav-back" (iOS only; Android uses hardware back)
```

Maestro flows reference these IDs:

```yaml
- tapOn:
    id: "nav-link-menu"
```

---

## Artifact Capture

On **failure**, Maestro automatically captures:
- **Screenshots**: Last state before failure
- **Video**: Full flow replay (useful for debugging timing issues)
- **Logs**: Maestro runner logs + adb logcat

Example failure output:

```
reports/e2e/maestro/
├── junit-results.xml
├── screenshots/
│   ├── flow_home-menu_step_5.png
│   └── flow_home-menu_error.png
├── logs/
│   ├── maestro.log
│   └── logcat.log
└── video.mp4
```

---

## Limitations & Known Issues

### Not Automated (Residual H2 — iOS-specific)
- **iOS swipe-to-go-back** cannot be tested on Windows/Linux (requires macOS + Simulator)
- **Documented strategy:** Same flows run on macOS CI with iOS Simulator

### Pre-requisites
- Emulator must be booted before `maestro test` (Maestro CLI doesn't auto-boot)
- App must be installable (debug APK or via `eas build`)
- Network interception (F2) requires Maestro's network proxy (local setup)

### Timing & Flakiness
- Large text scaling (G3) not tested in Maestro (no layout inspection)
- Modal animations (200ms) may require `waitFor` if timing is tight

---

## CI/CD Integration

**Pre-push gate:**

```bash
npm run e2e:maestro:verify
```

**GitHub Actions example:**

```yaml
- name: Run Maestro E2E
  run: |
    emulator -avd Pixel_4_API_33 -no-snapshot-load &
    sleep 15 && adb wait-for-device
    npx tsx e2e/maestro/index.ts
    
- name: Upload test report
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: maestro-results
    path: reports/e2e/maestro/
```

---

## Troubleshooting

**Emulator won't boot:**
```bash
# Kill and restart
pkill -f emulator
emulator -avd Pixel_4_API_33 -no-snapshot-load
```

**App won't install:**
```bash
adb uninstall com.casamaiz.consumer
npm run build:android
adb install build/app-debug.apk
```

**Maestro timeout waiting for app:**
- Check if app is actually running: `adb shell "dumpsys window | grep com.casamaiz"`
- Increase `waitForAppLaunch` in `maestro.yaml`

**Flow passes locally but fails in CI:**
- Add `waitFor` before tapping elements (CI is slower)
- Check network connectivity in CI environment

---

**Generated during Phase 4 of the Senior QA Engineer Assessment.**
