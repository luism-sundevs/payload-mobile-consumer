# Casa Maíz mobile

Native React Native application for iOS and Android, powered by the versioned
Payload CMS content API.

## What the app demonstrates

- CMS-driven home, menu, promotions, legal content, and forms
- Server-side targeting by platform, market, audience, and app version
- Feature flags, maintenance mode, notices, and app-update policies
- Persistent AsyncStorage fallback when the network is unavailable
- Content alerts triggered on load, delay, or scroll position
- CMS-controlled navigation and the `casamaiz://` deep-link scheme
- Optional PostHog analytics that is disabled by default
- Accessible loading, error, retry, offline, form, and navigation states

## Requirements

- Node.js 22.11 or newer
- npm 10 or newer
- Android Studio with SDK 36 and a Java version supported by React Native 0.86
- macOS with Xcode and CocoaPods for iOS development
- Ruby and Bundler versions compatible with the checked-in `Gemfile.lock`

## Installation

```bash
npm ci
cp .env.example .env
```

The sample environment points both platforms and all build types to the public,
read-only CMS:

- CMS: `https://payload-cms-poc-seven.vercel.app`
- API documentation: `https://payload-cms-poc-seven.vercel.app/api/docs`
- Website consumer: `https://payload-website-consumer.vercel.app`

Mobile environment variables are compiled into the application. They are
configuration values, not a safe place for secrets.

### Optional local CMS

Override `CMS_URL` in the untracked `.env` file when developing against a local
Payload instance:

```dotenv
# iOS simulator
CMS_URL=http://localhost:3000

# Android emulator
CMS_URL=http://10.0.2.2:3000
```

Physical devices need the development computer's LAN address or an HTTPS tunnel.

## Run the application

Start Metro:

```bash
npm start
```

Then run one native target in a second terminal:

```bash
npm run ios
npm run android
```

Install iOS native dependencies after changing native packages:

```bash
bundle install
cd ios
bundle exec pod install
```

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `CMS_URL` | Public Payload CMS | Versioned content and form API |
| `WEBSITE_URL` | Public website consumer | Web fallback and reservations |
| `CMS_REQUEST_TIMEOUT_MS` | `10000` | Network timeout in milliseconds |
| `DEFAULT_MARKET` | `MX` | Market sent to the targeting API |
| `ENABLE_ANALYTICS` | `false` | Enables PostHog only when a token is also present |
| `POSTHOG_PROJECT_TOKEN` | Empty | Public PostHog project token |
| `POSTHOG_HOST` | US PostHog cloud | PostHog ingestion host |

The app remains fully usable when analytics is disabled or unconfigured.

## Quality checks

```bash
npm run typecheck
npm run lint
npm test -- --runInBand
npm run test:ci
```

The baseline suite covers CMS contracts, cache behavior, alert frequency,
rendered blocks, form requests, validation, accessibility, and external
navigation. React Native Testing Library is available for additional
component and integration tests.

### Appium mobile smoke test

The Appium boilerplate lives under `e2e/appium` and uses TypeScript with
WebdriverIO. It does not modify the application or its native projects. Build
and install the debug app before running the smoke suite.

Install the JavaScript and iOS dependencies once:

```bash
npm ci
bundle install
(cd ios && bundle exec pod install)
```

Install the Appium drivers once:

```bash
npx appium driver install uiautomator2
npx appium driver install xcuitest
```

#### iOS

Terminal 1, boot a simulator and build the app:

```bash
SIMULATOR_UDID="$(xcrun simctl list devices available | awk -F '[()]' '/iPhone 17 Pro/ {print $2; exit}')"
xcrun simctl boot "$SIMULATOR_UDID" 2>/dev/null || true
xcrun simctl bootstatus "$SIMULATOR_UDID" -b
open -a Simulator
npx react-native run-ios --udid "$SIMULATOR_UDID"
```

Terminal 2, start Appium:

```bash
npx appium --address 127.0.0.1 --port 4723
```

Terminal 3, run the iOS smoke suite:

```bash
APPIUM_PLATFORM=ios \
APPIUM_DEVICE_NAME="iPhone 17 Pro" \
npm run e2e:appium
```

When the app was installed with `npx react-native run-ios`, omit
`APPIUM_APP_PATH`; Appium attaches to the installed app using its bundle ID.
Set `APPIUM_APP_PATH` only when the simulator app bundle is available at a
custom path.

#### Android

The verified local setup uses the `Pixel_7_API_37_2_PS16K` AVD with the
`system-images;android-37.2;google_apis_playstore_ps16k;x86_64` image. In Fish,
configure the SDK and supported Java runtime once:

```fish
set -Ux ANDROID_HOME $HOME/Library/Android/sdk
set -Ux ANDROID_SDK_ROOT $ANDROID_HOME
fish_add_path -U $ANDROID_HOME/platform-tools
fish_add_path -U $ANDROID_HOME/emulator
set -Ux JAVA_HOME /usr/local/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home
```

List and start the emulator. Detach it from the shell so closing the terminal
does not shut it down:

```bash
emulator -list-avds
nohup emulator -avd Pixel_7_API_37_2_PS16K -no-snapshot -no-boot-anim \
  >/tmp/pixel7-emulator.log 2>&1 </dev/null &
adb wait-for-device
adb -s emulator-5554 reverse tcp:8081 tcp:8081
```

For the x86_64 emulator, build and install the debug APK with the emulator ABI:

```fish
./android/gradlew -p android assembleDebug \
  -PreactNativeArchitectures=x86_64
adb -s emulator-5554 install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Start Metro and Appium in separate terminals, then run the Android suite:

```bash
npm start
npx appium --address 127.0.0.1 --port 4723
APPIUM_PLATFORM=android \
APPIUM_DEVICE_NAME=Pixel_7_API_37_2_PS16K \
APPIUM_NO_RESET=true \
npm run e2e:appium
```

Useful overrides include `APPIUM_DEVICE_NAME`, `APPIUM_HOST`, `APPIUM_PORT`,
`APPIUM_APP_PACKAGE`, `APPIUM_APP_ACTIVITY`, `APPIUM_BUNDLE_ID`,
`APPIUM_APP_PATH`, `APPIUM_NO_RESET`, and `APPIUM_REPORT_PATH`. The runner
uses the app's existing accessibility/test identifiers, waits on displayed
elements instead of sleeping, and exits non-zero when a check fails. Its
machine-readable report is written to `reports/appium/results.json`, with
failure screenshots beside it. Validate the Appium TypeScript separately with:

```bash
npm run e2e:appium:typecheck
```

The smoke suite covers the CMS-driven Home-to-Menu journey, Privacy through
the supported `casamaiz://legal/privacy_policy` deep link, and recovery from an
unavailable legal document using the app's error and retry states. The invalid
legal key is deterministic and read-only against the shared CMS. The suite can
run on Android and iOS. Android uses Appium's `mobile: deepLink` command with
the `url` parameter, while iOS uses the URL launch command. Android test IDs
are queried as UiAutomator resource IDs; iOS test IDs are queried as
accessibility IDs.

The runner writes a single report to `reports/appium/results.json`, so run the
platform suites sequentially or copy the report after each run when comparing
both results. `APPIUM_NO_RESET=true` preserves an already installed debug app,
which is useful when testing against Metro.

## Deep links

The `casamaiz://` scheme supports:

- `casamaiz://`
- `casamaiz://menu`
- `casamaiz://reservas`
- `casamaiz://reorder`
- `casamaiz://legal/:key`

CMS paths supported natively are routed inside the application. Other internal
CMS paths open on the public website so links never fail silently.

## Offline behavior

Successful CMS responses are cached with their next scheduled visibility
transition. If a request fails, valid cached content is returned and marked as
offline. Expired or malformed entries are discarded. Fresh network content is
still rendered if the device cannot write to local storage.

## Troubleshooting

- If native environment variables change, stop Metro and rebuild the app.
- If iOS native modules are missing, run `bundle exec pod install` in `ios/`.
- If an Android emulator cannot reach a local CMS, use `10.0.2.2`, not
  `localhost`.
- If Android is built manually instead of through `run-android`, run
  `adb reverse tcp:8081 tcp:8081` so the debug app can reach Metro.
- Android builds require JDK 17 for the native CMake step; newer JDK versions
  can fail with Java restricted-method errors.
- The iOS smoke app can remain on `screen-loading` when its CMS request does
  not complete. Check the simulator's CMS/network access and rebuild after
  changing `.env` values.
- If Metro serves stale code, restart it with `npm start -- --reset-cache`.
