# Casa Maíz mobile

Native React Native application for iOS and Android, powered by the versioned
Payload CMS content API.

Assessment branch: `assessment/alfonso-delacruz`.

API contract tests and Playwright coverage for the website live in the separate
repository `casa-maiz-quality-automation`. The defect report is in that
repository at `docs/DEFECT_REPORT.md`.

All documentation, test names, comments, and reports in this repository are in
English.

## What the app demonstrates

- CMS-driven home, menu, promotions, legal content, and forms
- Server-side targeting by platform, market, audience, and app version
- Feature flags, maintenance mode, notices, and app-update policies
- Persistent AsyncStorage fallback when the network is unavailable
- Content alerts triggered on load, delay, or scroll position
- CMS-controlled navigation and the `casamaiz://` deep-link scheme
- Optional PostHog analytics that is disabled by default
- Accessible loading, error, retry, offline, form, and navigation states

## Risk model

| Risk                                                 | Layer                                                         | Why this layer                                                |
| ---------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------- |
| Versioned contract rejection and cache write failure | Jest (`ContentAPI`)                                           | Deterministic fetch/AsyncStorage mocks; no device             |
| `nextChangeAt` cache boundary                        | Jest (`MediaAndCacheBoundaries`, `ContentCache`)              | Controlled `now`; E2E cannot freeze CMS schedules             |
| Unknown / empty / image-less CMS blocks              | RNTL (`HeroBlock`, `CMSPageScreen`, baseline `BlockRenderer`) | Prove the React tree does not crash                           |
| CMS destination resolution                           | Jest (`routeForPath`, `contentLinks`)                         | Pure mapping; E2E would overfit to current nav copy           |
| Alert dismiss, delay trigger, Privacy CTA            | RNTL (`ContentAlerts.interaction`)                            | Fake timers; Maestro still covers the live alert when present |
| Stale bootstrap after a failed refresh               | RNTL (`AppContentProvider`)                                   | Effect + state without a device                               |
| Hung request cancellation                            | Jest (`ContentAPI` timeout)                                   | Fake timers + AbortController                                 |
| iOS vs Android store URL                             | RNTL (`OperationalGate.platform`)                             | `Platform.OS` mocked only at that boundary                    |
| Accessible names, roles, media alt, retry            | RNTL (`Accessibility`, `UserFacingStates`)                    | Semantics, not screenshots                                    |
| Home → Menu using CMS-driven tabs                    | Maestro iOS (Android documented)                              | Real navigation chrome                                        |
| Privacy via CMS alert destination or notice          | Maestro                                                       | Highest stable live journey in this build                     |
| Offline launch without cache                         | Maestro Android airplane mode                                 | iOS Simulator has no equivalent airplane API                  |

## Test architecture

- **Baseline** tests in `__tests__/` used `react-test-renderer` for block
  rendering and a smaller RNTL set for OperationalGate and user-facing states.
  They remain; they are not counted as candidate work.
- **Candidate** tests use React Native Testing Library, semantic queries, and
  intentional `testID`s. They target production boundaries rather than private
  internals.
- **Maestro** YAML is intentionally small. `e2e/run-maestro.js` fetches live CMS
  content, injects labels, selects platform tags, and writes JUnit plus debug
  output. That is the engineered fixture/reporting layer around Maestro.
- Live API and Playwright stay out of this repository.

## Work inventory

### Baseline (do not treat as candidate contributions)

- `__tests__/BlockRenderer.test.tsx`
- `__tests__/ContentAPI.test.ts` (original cases)
- `__tests__/ContentCache.test.ts`
- `__tests__/ContentAlerts.test.tsx`
- `__tests__/ContentAlertFrequency.test.ts`
- `__tests__/FormsAPI.test.ts`
- `__tests__/OperationalGate.test.tsx`
- `__tests__/UserFacingStates.test.tsx`

### Added

- `__tests__/HeroBlock.test.tsx`
- `__tests__/RemoteImage.test.tsx`
- `__tests__/contentLinks.test.ts`
- `__tests__/routeForPath.test.ts`
- `__tests__/CMSPageScreen.test.tsx`
- `__tests__/AppContentProvider.test.tsx`
- `__tests__/ContentAlerts.interaction.test.tsx`
- `__tests__/OperationalGate.platform.test.tsx`
- `__tests__/MediaAndCacheBoundaries.test.ts`
- `__tests__/Accessibility.test.tsx`
- `e2e/` Maestro flows, CMS env loader, and runner
- `src/navigation/routeForPath.ts`

### Modified (test infrastructure only)

- `src/screens/CMSPageScreen.tsx` — import the extracted destination resolver
- `src/components/blocks/HeroBlock.tsx` — `testID` and `accessibilityLabel` on CTAs
- `src/components/blocks/ContentBlocks.tsx` — `testID` and `accessibilityLabel` on restaurant CTA
- `jest.config.js` — JUnit + coverage output under `reports/jest`
- `package.json` — `test:e2e:*` scripts and `jest-junit`
- `__tests__/ContentAPI.test.ts` — timeout/cancellation case with fake timers
- `.gitignore` — report artifacts
- this README

No CMS seed data, native store listing, or form-submission behavior was changed
to make assertions pass.

## Requirements

- Node.js 22.11 or newer
- npm 10 or newer
- Android Studio with SDK 36 and a Java version supported by React Native 0.86
- macOS with Xcode and CocoaPods for iOS development
- Ruby and Bundler versions compatible with the checked-in `Gemfile.lock`
- [Maestro CLI](https://maestro.mobile.dev/) for native end-to-end runs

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

| Variable                 | Default                 | Purpose                                           |
| ------------------------ | ----------------------- | ------------------------------------------------- |
| `CMS_URL`                | Public Payload CMS      | Versioned content and form API                    |
| `WEBSITE_URL`            | Public website consumer | Web fallback and reservations                     |
| `CMS_REQUEST_TIMEOUT_MS` | `10000`                 | Network timeout in milliseconds                   |
| `DEFAULT_MARKET`         | `MX`                    | Market sent to the targeting API                  |
| `ENABLE_ANALYTICS`       | `false`                 | Enables PostHog only when a token is also present |
| `POSTHOG_PROJECT_TOKEN`  | Empty                   | Public PostHog project token                      |
| `POSTHOG_HOST`           | US PostHog cloud        | PostHog ingestion host                            |

The app remains fully usable when analytics is disabled or unconfigured.

## Quality checks

```bash
npm ci
npm run typecheck
npm run lint
npm test -- --runInBand
npm run test:ci
```

`npm test` and `npm run test:ci` exit non-zero on failure and write:

- JUnit: `reports/jest/junit.xml`
- Coverage (CI): `reports/jest/coverage/`

### Baseline vs candidate tests

The original suite covers CMS contracts, cache behavior, alert frequency,
rendered blocks, form requests, validation, accessibility, and external
navigation. Candidate tests add RNTL coverage for the hero/block tree, media
URLs, destination resolution, page composition, bootstrap staleness, delayed
alerts, platform store URLs, and Assistive Technology semantics.

## Mobile end-to-end

Install Maestro, boot a simulator or emulator, and install the debug app first
(`npm run ios` or `npm run android`).

### iOS (executable local command)

Prerequisites: Xcode Simulator, CocoaPods install, app installed as
`org.reactjs.native.example.MobileRestaurant`.

```bash
npm run test:e2e:ios
```

Runs the Home → Menu journey and the Privacy / operational-notice journey.
Labels are loaded from the live CMS immediately before Maestro starts. There
are no fixed sleeps; Maestro uses `extendedWaitUntil`.

### Android (second-platform strategy)

Prerequisites: Android emulator or device with `com.mobilerestaurant` installed,
and emulator support for airplane mode.

```bash
npm run test:e2e:android
```

Runs the same CMS journeys plus `offline-recovery.yaml`, which clears app
state, enables airplane mode, asserts the retry path, restores network, and
recovers. That degradation flow is tagged `degradation` and is included only on
Android because iOS Simulator does not expose a reliable Maestro airplane-mode
API.

To run the same Android journeys on a physical device, keep USB debugging on
and confirm `adb devices` lists the target.

### Artifacts

| Output                            | Location                              |
| --------------------------------- | ------------------------------------- |
| JUnit                             | `reports/e2e/<platform>-junit.xml`    |
| Maestro debug (screenshots, logs) | `reports/e2e/<platform>-debug/`       |
| CMS env snapshot used by the run  | `reports/e2e/<platform>-cms-env.json` |

## Accessibility automation

Executable proofs:

- Accessible names, roles, and alert live regions (`Accessibility`, `ContentAlerts.interaction`)
- CMS media `alt` forwarded to native `Image` (`RemoteImage`, `Accessibility`)
- Retry control labeled for assistive technology (`UserFacingStates`, `Accessibility`)
- Dismiss control `hitSlop` remains on the production alert close button

Limitations: RNTL cannot prove VoiceOver rotor order, Dynamic Type reflow on a
real iOS settings change, or TalkBack focus after a native modal. Maestro
asserts `testID`s and visible CMS titles, not WCAG contrast.

## Data strategy

Component tests use builders and mocks. They never call the shared CMS.
Maestro is read-only: it launches the app against the public CMS and does not
submit forms. Assertions prefer destination paths, `blockType`, and
accessibility names over document ids.

## Trade-offs

- Maestro over Detox/Appium to keep native E2E inside the 3–4 day window, with
  a TypeScript/Node runner so YAML is not the architecture.
- `Platform.OS` is mocked only in OperationalGate store-URL tests.
- Destination resolution was extracted so it can be tested without mounting the
  navigator. That is the only production refactor.
- Known CMS contract defects are reported in the automation repository, not
  weakened here.

## AI and code-agent use

Cursor (Grok) was used to read the assessment, inspect this codebase, and draft
tests, Maestro flows, and documentation. Layering, Maestro-vs-Detox, the
known-defect policy, and which production APIs were extracted are candidate
judgments. Every added test is intended to be explainable, editable, and
debuggable in review.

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
- If Maestro cannot see `tab-menu` or `cms-page-home`, confirm the debug build
  includes the candidate `testID`s from this branch.
