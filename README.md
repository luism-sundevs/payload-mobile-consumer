# Payload Mobile Consumer — QA Automation Assessment

React Native mobile quality engineering implementation for a CMS-driven consumer application.

The test strategy focuses on high-risk production boundaries, deterministic component/integration coverage, accessibility, CMS-driven rendering, cache/offline behavior, and critical mobile user journeys.

---

## 1. Assessment Scope

This repository contains the **mobile deliverable** for the Senior QA Engineer technical assessment.

The implementation covers:

* React Native component and integration testing with Jest + React Native Testing Library.
* CMS-driven content rendering.
* Dynamic block rendering and forward-compatible handling of unknown content.
* Bootstrap/content loading and error states.
* Operational controls and user-facing alerts.
* Cache and stale/offline content behavior.
* Accessibility semantics for critical controls.
* Android end-to-end testing with Maestro.
* Machine-readable test reports and failure artifacts.
* Documentation of quality risks, test architecture, data strategy, trade-offs, and residual risks.

The API and Web Playwright deliverable is maintained separately as required by the assessment.

---

## 2. Technology Stack

| Area               | Technology                                       |
| ------------------ | ------------------------------------------------ |
| Mobile             | React Native 0.86                                |
| Language           | TypeScript                                       |
| Unit / Integration | Jest                                             |
| Component Testing  | React Native Testing Library                     |
| Mobile E2E         | Maestro 2.10.0                                   |
| Runtime            | Node.js >= 22.11.0                               |
| Package Manager    | npm                                              |
| Android            | Android SDK / API 35 emulator                    |
| Java               | JDK compatible with the React Native environment |
| CMS                | Payload CMS                                      |
| Version Control    | Git                                              |

---

## 3. Requirements

### Required

* Node.js `>= 22.11.0`
* npm `>= 10`
* Java/JDK compatible with the React Native 0.86 Android toolchain
* Android SDK
* Android emulator or physical Android device
* Maestro CLI `2.10.0` or compatible version

### iOS development

For iOS execution:

* macOS
* Xcode
* CocoaPods
* iOS Simulator or physical iOS device

---

## 4. Installation

Clone the repository and install dependencies using the lockfile:

```bash
git clone <repository-url>
cd payload-mobile-consumer
npm ci
```

Using `npm ci` ensures that the dependency versions resolved from `package-lock.json` are used consistently.

Maestro is installed and managed separately from npm and is therefore not listed in `package.json`.

---

## 5. Environment Configuration

The application consumes content from a Payload CMS backend.

The default public CMS environment is:

```text
https://payload-cms-poc-seven.vercel.app
```

Relevant API resources:

```text
/api/content/v1/bootstrap
/api/content/v1/pages/home
/api/content/v1/pages/menu
/api/content/v1/legal/privacy_policy
/api/media/file/{filename}
```

API documentation:

```text
https://payload-cms-poc-seven.vercel.app/api/docs
```

OpenAPI specification:

```text
https://payload-cms-poc-seven.vercel.app/api/openapi.json
```

The application supports environment configuration for CMS endpoint overrides.

Do not commit credentials, secrets, private tokens, or local environment files.

---

## 6. Run the Application

### Start Metro

```bash
npm start
```

For a clean Metro cache:

```bash
npm start -- --reset-cache
```

### Android

```bash
npm run android
```

### iOS

```bash
npm run ios
```

For iOS, install CocoaPods dependencies when required:

```bash
cd ios
pod install
cd ..
```

---

## 7. Type Checking

Run TypeScript validation without generating build output:

```bash
npm run typecheck
```

Expected result:

```text
Found 0 errors.
```

---

## 8. Jest / React Native Testing Library

Run the complete test suite:

```bash
npm test
```

Run tests with coverage:

```bash
npm run test:ci
```

The test suite focuses on production boundaries rather than implementation details.

Current local baseline after the assessment changes:

```text
Test Suites: 13 passed, 13 total
Tests:       182 passed, 182 total
```

Current coverage:

```text
Statements: 90.92%
Branches:   81.87%
Functions:  81.19%
Lines:      93.50%
```

Coverage is treated as a supporting quality metric. The primary objective is meaningful risk coverage.

---

## 9. Mobile Test Coverage

The Jest/RNTL suite covers high-risk application behavior including:

### Content

* Bootstrap loading.
* Successful CMS responses.
* Invalid responses.
* Error states.
* Retry behavior.
* Cache fallback.
* Stale content.
* Empty content.
* Optional fields.

### Dynamic rendering

* Supported content blocks.
* Block renderer behavior.
* Hero block.
* Promo rail block.
* Shared blocks.
* Unknown blocks.
* Missing optional data.
* Unavailable media/content.

### Operational behavior

* Operational notices.
* Maintenance states.
* User dismissal.
* Retry behavior.
* User-facing error states.
* Required and recommended app-update behavior.
* App-store link failure handling.

### Navigation and links

* CMS-driven destinations.
* Content links.
* Page composition.
* User-facing navigation behavior.

### Accessibility

Critical controls are tested using semantic roles, accessible labels, and intentional test/accessibility identifiers where appropriate.

Examples include:

* Loading state.
* Error state.
* Retry button.
* Alert state.
* Alert dismissal control.
* Update and maintenance controls.

---

## 10. Maestro Mobile E2E

The mobile E2E framework selected for this assessment is **Maestro**.

The current Android environment used for validation is:

```text
Android API: 35
AVD:         QA_Android35
Device:      emulator-5554
App ID:      com.mobilerestaurant
Maestro:     2.10.0
```

### Current E2E scenarios

#### Home → Menu

File:

```text
e2e/maestro/home-to-menu.yaml
```

Validates:

1. Application launches from a clean state.
2. CMS-driven Home screen becomes available.
3. CMS-driven Home content is rendered.
4. Home content list is available.
5. User navigates to Menu.
6. CMS-driven Menu screen becomes available.
7. Menu content list is rendered.

The flow synchronizes on the CMS-driven Home and Menu screens rather than relying on fixed delays.

#### Operational alert dismissal

File:

```text
e2e/maestro/dismiss-operational-alert.yaml
```

Validates:

1. Application launches from a clean state.
2. CMS-driven Home content becomes available.
3. Operational alert is displayed.
4. Alert dismissal control is available.
5. User dismisses the alert.
6. Alert is no longer visible.

The flow waits directly for `cms-page-home` before validating the alert. This avoids assuming that an earlier navigation element necessarily means that CMS content has completed rendering.

---

## 11. Run Maestro

The repository provides an npm script for the complete Maestro suite:

```bash
npm run test:e2e
```

Equivalent direct command:

```bash
maestro --device emulator-5554 test e2e/maestro
```

Individual flows can also be executed:

```bash
maestro --device emulator-5554 test e2e/maestro/home-to-menu.yaml
```

```bash
maestro --device emulator-5554 test e2e/maestro/dismiss-operational-alert.yaml
```

Expected result:

```text
2/2 Flow Passed
```

---

## 12. Maestro Reports

The repository provides a dedicated reporting script:

```bash
npm run test:e2e:report
```

This generates machine-readable JUnit results together with test output and debug artifacts.

Equivalent direct command:

```bash
maestro --device emulator-5554 test e2e/maestro \
  --format junit \
  --output reports/maestro/maestro-results.xml \
  --test-output-dir reports/maestro/artifacts \
  --debug-output reports/maestro/debug
```

Expected structure:

```text
reports/
└── maestro/
    ├── maestro-results.xml
    ├── artifacts/
    └── debug/
```

The JUnit XML provides machine-readable E2E results.

The artifacts directory is used for execution evidence such as screenshots and other test output.

The debug directory contains diagnostic output useful when investigating failures.

Generated reports and artifacts are excluded from source control through `.gitignore`.

---

## 13. E2E Synchronization and Stability

The E2E flows use application-state-based synchronization rather than fixed time delays.

For example, the Home → Menu journey waits for:

```text
cms-page-home
```

before interacting with the application.

The Menu journey then waits for:

```text
cms-page-menu
```

before validating the Menu content.

The operational alert journey also waits directly for:

```text
cms-page-home
```

before validating the alert.

This approach avoids assumptions such as:

```text
tab-home visible
        ↓
CMS content must be ready
```

Instead, the tests synchronize on the actual functional state required by the journey:

```text
CMS Home available
        ↓
CMS content available
        ↓
user interaction
```

The suite intentionally avoids:

* Fixed `sleep` commands.
* Arbitrary wait times as synchronization.
* Global retries that could hide flaky behavior.
* Relaxing assertions to make failures pass.

A transient E2E synchronization failure was observed during an earlier execution where the Home screen assertion was reached before the CMS-driven screen became visible. The affected flow subsequently passed when executed independently and when the complete suite was rerun.

The flows were adjusted to wait directly for the CMS-driven screen instead of an earlier navigation element.

External CMS/network availability remains a residual environmental dependency during live application startup and is documented in `docs/quality-risk-report.md`.

---

## 14. Stable Selectors

The E2E tests use stable accessibility identifiers and semantic selectors instead of fragile implementation details.

Examples:

```text
tab-home
tab-menu
cms-page-home
cms-page-home-list
cms-page-menu
cms-page-menu-list
content-alert-top-bar
dismiss-top-bar-alert
```

Selectors represent meaningful application behavior and user-facing controls.

The tests avoid:

* XPath-heavy selectors.
* Absolute coordinates.
* Fixed sleeps.
* Randomly generated selectors.
* Assertions against private component internals.

---

## 15. Deterministic Failure Strategy

External CMS failures are not used as a prerequisite for mobile E2E execution.

Deterministic failure and degradation behavior is tested at the Jest/RNTL integration layer, where network failures, invalid responses, cache states, and retry behavior can be controlled reliably.

This provides:

* deterministic execution;
* faster feedback;
* better failure diagnosis;
* independence from external service availability.

The E2E layer is therefore focused on critical integrated user journeys.

The distinction between deterministic integration testing and live E2E testing prevents external service variability from becoming the primary mechanism for validating application error handling.

---

## 16. Platform Strategy

Android is the currently validated mobile E2E platform.

The test architecture is designed to support equivalent iOS execution using the same user journeys and stable semantic selectors.

The second-platform strategy is:

1. Reuse the same business-level scenarios.
2. Reuse accessibility identifiers where the native implementation supports them.
3. Validate platform-specific rendering or interaction behavior at the application boundary.
4. Execute the same Maestro journeys on an iOS Simulator.
5. Add platform-specific selectors only when native behavior genuinely differs.

A complete physical-device matrix is outside the scope of this assessment.

---

## 17. CMS and Data Strategy

The CMS is treated as a **read-only dependency** for this assessment.

Tests do not:

* modify CMS content;
* alter production configuration;
* create unnecessary form submissions;
* depend on CMS mutations to establish test state.

Live CMS data is useful for validating real integration behavior.

Deterministic mocked data is used when testing application behavior such as:

* malformed responses;
* unavailable content;
* cache fallback;
* stale state;
* unknown blocks;
* missing optional fields;
* retry behavior.

Assertions focus on structural contracts and user outcomes rather than unstable editorial details.

---

## 18. Quality and Risk Documentation

Detailed quality engineering analysis is intentionally maintained outside this README.

The following document contains:

* risk model;
* risk-based test strategy;
* test architecture;
* high-risk production boundaries;
* data strategy;
* cache/offline strategy;
* accessibility strategy and limitations;
* baseline/added/modified inventory;
* failure/degradation strategy;
* known defects and quality risks;
* trade-offs;
* AI-assisted development;
* residual risks.

See:

```text
docs/quality-risk-report.md
```

---

## 19. Project Structure

```text
payload-mobile-consumer/
│
├── android/
├── ios/
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── navigation/
│   ├── screens/
│   └── types/
│
├── test/
│   └── mocks/
│
├── __tests__/
│   ├── BlockRenderer.test.tsx
│   ├── ContentAlertFrequency.test.tsx
│   ├── ContentAlerts.test.tsx
│   ├── ContentAPI.test.tsx
│   ├── ContentBlocks.test.tsx
│   ├── ContentCache.test.ts
│   ├── FormsAPI.test.tsx
│   ├── HeroBlock.test.tsx
│   ├── OperationalGate.test.tsx
│   ├── PromoRailBlock.test.tsx
│   ├── SharedBlocks.test.tsx
│   ├── UserFacingStates.test.tsx
│   └── contentLinks.test.ts
│
├── e2e/
│   └── maestro/
│       ├── home-to-menu.yaml
│       └── dismiss-operational-alert.yaml
│
├── docs/
│   └── quality-risk-report.md
│
├── coverage/
├── reports/
├── App.tsx
├── package.json
├── package-lock.json
├── jest.config.js
└── README.md
```

---

## 20. Deep Links

The application supports the following deep-link patterns:

```text
casamaiz://menu

casamaiz://reservas

casamaiz://reorder

casamaiz://legal/<key>
```

These can be used during local navigation validation.

---

## 21. Offline and Stale Content

The application maintains a successful bootstrap response in local storage.

When the CMS is temporarily unavailable:

1. A previously valid cached response can be used.
2. The application marks the content as stale.
3. The UI communicates the stale/offline state.
4. A refresh can be requested.
5. If no valid content exists, the application exposes a user-facing error state.

The related behavior is covered by automated integration tests.

---

## 22. Troubleshooting

### Android device not detected

Check ADB:

```bash
adb devices
```

Expected:

```text
emulator-5554    device
```

If required:

```bash
adb kill-server
adb start-server
adb devices
```

### Maestro cannot find the device

Verify the available devices:

```bash
maestro devices
```

Then run:

```bash
maestro --device emulator-5554 test e2e/maestro
```

### Metro cache issues

Stop the current Metro process and restart it with:

```bash
npm start -- --reset-cache
```

Then rebuild or relaunch the application.

### Android build fails because of Windows path length

The repository should be located under a short path.

Example:

```text
C:\qa\payload-mobile-consumer
```

This avoids Windows path-length issues that can occur in React Native native/CMake build directories.

### iOS dependencies

From the `ios` directory:

```bash
pod install
```

Then return to the repository root and run:

```bash
npm run ios
```

---

## 23. Local Reproducibility

The expected validation sequence is:

### 1. Install dependencies

```bash
npm ci
```

### 2. Typecheck

```bash
npm run typecheck
```

### 3. Run automated component/integration tests

```bash
npm run test:ci
```

### 4. Start Android environment

Ensure an Android emulator is running:

```text
QA_Android35
```

### 5. Run mobile E2E

```bash
npm run test:e2e
```

### 6. Generate E2E report

```bash
npm run test:e2e:report
```

The reporting command generates:

```text
reports/
└── maestro/
    ├── maestro-results.xml
    ├── artifacts/
    └── debug/
```

---

## 24. Quality Commands Summary

| Purpose                      | Command                      |
| ---------------------------- | ---------------------------- |
| Install                      | `npm ci`                     |
| Start Metro                  | `npm start`                  |
| Start Metro with clean cache | `npm start -- --reset-cache` |
| Android                      | `npm run android`            |
| iOS                          | `npm run ios`                |
| Typecheck                    | `npm run typecheck`          |
| Jest                         | `npm test`                   |
| Jest + coverage              | `npm run test:ci`            |
| Mobile E2E                   | `npm run test:e2e`           |
| Maestro JUnit + artifacts    | `npm run test:e2e:report`    |

---

## 25. Submission Notes

This repository is intended to be submitted as the mobile assessment deliverable.

The implementation intentionally keeps:

* test execution deterministic;
* CMS access read-only;
* selectors stable;
* assertions user/outcome oriented;
* failure scenarios reproducible;
* generated reports outside source control;
* secrets outside the repository.

The E2E implementation avoids fixed sleeps and global retries. Synchronization is based on meaningful application states to reduce timing-related instability without weakening functional assertions.

Detailed quality decisions and remaining risks are documented in:

```text
docs/quality-risk-report.md
```
