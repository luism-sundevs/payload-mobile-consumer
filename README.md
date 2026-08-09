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

`npm run test:ci` also produces a machine-readable JUnit result at
`reports/jest/junit.xml` and coverage under `coverage/`. Both directories are
generated evidence and intentionally ignored by Git.

### Risk model and test architecture

The primary risks are incompatible or optional CMS content, stale offline
content, broken CMS actions, inaccessible dynamic controls, and recovery from
unavailable content. Jest and React Native Testing Library cover deterministic
component and integration behavior: CMS contracts and platform targeting,
cache behavior, alert lifecycle, CMS page composition, rendered blocks,
unavailable media, unknown-block resilience, form requests, validation,
accessibility, and internal or external navigation.

Maestro covers only high-value Android journeys that cross launch, CMS
delivery, rendering, native navigation, deep links, and visible error recovery.
This keeps contract and rendering edge cases at faster, more deterministic
layers while retaining a small device-level confidence slice.

### Data strategy and trade-offs

Tests use public, read-only CMS content and do not submit forms or mutate the
shared environment. Unit and integration tests use deterministic mocks; Android
unavailable-content coverage uses a local server that returns only `503`.
Successful CMS responses are cached by the application so offline behavior can
be tested without changing shared data.

This strategy avoids shared-state and execution-order dependencies, at the cost
of relying on an external public delivery environment for live E2E. Android is
the locally executed E2E target on Windows. The same accessibility identifiers
and Maestro flows support iOS execution on macOS, but Xcode and the Apple
simulator are unavailable on Windows. Automated accessibility checks validate
roles, labels, and operability; screen-reader focus order, every dynamic-type
size, contrast, and localization require targeted manual specialist checks.

### Assessment work inventory

The upstream baseline is the React Native application and its existing CMS
content, navigation, accessibility, caching, and component-test foundations.
The assessment work extends that baseline with CMS page integration coverage,
platform-aware API coverage, resilient dynamic block behavior, formal quality
and E2E documentation, Android Maestro flows and runners, and generated test
evidence commands.

Modified baseline areas include CMS page composition and navigation,
content-block rendering and links, hero/shared block accessibility and error
states, Content API test coverage, and the repository quality configuration.
New assessment-owned assets include `__tests__/CMSPageIntegration.test.tsx`,
`maestro/`, `scripts/e2e/`, and `docs/`. This inventory describes repository
scope and is not a substitute for Git history when attributing individual
commits.

### AI assistance

GitHub Copilot was used as a coding assistant for implementation, test and
documentation drafting, and quality-gap analysis. All resulting code, test
selection, assertions, and documentation were reviewed against the repository
standards and validated with the commands documented above.

## Mobile E2E

Maestro provides a small Android E2E slice at `maestro/android`. It deliberately
checks user journeys that cross the native application, CMS delivery, rendering,
and navigation boundaries; contract detail and block edge cases remain covered
at the API and React Native Testing Library layers.

| Flow | Risk reduced | Assertions |
| --- | --- | --- |
| `home-to-menu.yaml` | A CMS destination can render Home but fail to route or load Menu. | Waits for Home, taps the CMS `/menu` action by its destination-derived identifier, then verifies the Menu page and rendered content list. |
| `privacy.yaml` | A delivered legal destination can fail to resolve in native navigation. | Opens the supported `casamaiz://legal/privacy_policy` route, which corresponds to the bootstrap legal destination, and verifies the rendered document. |
| `unavailable-content.yaml` | A cold launch against unavailable CMS content can leave users without a recoverable state. | Uses a local read-only `503` server, verifies the visible error and retry control, then verifies retry remains safe. |

CMS link test IDs are generated from their delivered destination rather than
database identifiers or editorial labels. For example, `/menu` becomes
`cms-link-menu`. Page, error, retry, and legal test IDs are intentional native
automation contracts. Maestro waits for those application states and uses no
fixed sleeps or blanket retries.

### Android execution

Install Maestro from its official release and ensure `maestro`, Java 17, and
Android SDK Platform Tools are available in `PATH`.

#### Android from-scratch test run (app not installed)

Run each command exactly as shown, in order.

1. Open a terminal in the mobile repository:

```powershell
Set-Location "C:\QA programing practices\Sun dev test\payload-mobile-consumer"
```

2. Install dependencies:

```powershell
npm ci
```

3. Create the local environment file:

```powershell
Copy-Item .env.example .env
```

4. Boot an Android emulator (replace `Pixel_7` with your AVD name):

```powershell
& "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_7
```

5. Confirm the emulator is connected:

```powershell
adb devices
```

6. Run static checks and component or integration tests:

```powershell
npm run typecheck
npm run lint
npm run test:ci
```

7. Run Android live mobile E2E (installs the app automatically if missing):

```powershell
npm run test:e2e:android
```

8. Run Android unavailable-content mobile E2E (also installs automatically):

```powershell
npm run test:e2e:android:failure
```

The runners build and install the dedicated Android `e2e` variant, so no
separate app installation command is required. They write JUnit reports plus
Maestro diagnostics under `reports/maestro/android-live/`. It exits non-zero if
either flow fails.

That runner temporarily replaces the untracked `.env` with
`maestro/.env.failure`, starts `scripts/e2e/failure-server.mjs` on the host,
installs the e2e build configured for `http://10.0.2.2:3100`, runs the flow,
and restores `.env` in `finally`. The server only returns `503`; it never sends
requests to or mutates the shared CMS. Its JUnit report, diagnostic output, and
server log are stored under `reports/maestro/android-unavailable-content/`.

On Windows, React Native native builds can exceed the 260-character path limit.
Use a short physical checkout path such as `C:\src\payload-mobile-consumer` for
Android build and Metro commands. Do not use a `subst` drive for Metro because
Metro can mix mapped and physical paths during module resolution.

### iOS strategy

The flows use platform-neutral accessibility identifiers and can run on iOS with
Maestro from a macOS machine. Install Xcode, CocoaPods, Java 17, and Maestro;
run `bundle exec pod install` from `ios`; boot an iOS simulator; build the debug
application with Metro running; then execute the same flow files with
`maestro test maestro/android/<flow>.yaml`. iOS execution is not possible on
Windows because the Apple Simulator and Xcode require macOS. Android is the
locally executed platform for this submission.

Maestro validates visible accessibility nodes and interaction outcomes. It does
not prove screen-reader focus order, every dynamic-type size, or visual layout;
those risks remain covered by component accessibility tests and targeted manual
device checks.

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
- If Metro serves stale code, restart it with `npm start -- --reset-cache`.
