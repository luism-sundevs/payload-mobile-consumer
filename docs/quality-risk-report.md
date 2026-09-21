# Quality Risk Report

## 1. Purpose

This document describes the quality engineering strategy implemented for the mobile deliverable of the Senior QA Engineer technical assessment.

The strategy is risk-based and focuses on the production boundaries most likely to affect:

* application availability;
* CMS-driven content rendering;
* navigation and user journeys;
* operational controls;
* cache and offline behavior;
* accessibility;
* platform-specific behavior;
* resilience to malformed or incomplete CMS data;
* mobile end-to-end stability.

The objective is not to maximize test count or code coverage in isolation. The objective is to provide meaningful, repeatable evidence that high-risk user-facing behavior works correctly and that failures are observable and diagnosable.

---

# 2. Quality Risk Model

The assessment uses an **Impact × Likelihood** model.

| Risk Level | Definition                                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| Critical   | Failure can prevent the application from starting, rendering essential content, or completing a critical user journey. |
| High       | Failure can significantly affect user experience, navigation, content correctness, or operational behavior.            |
| Medium     | Failure affects a specific feature or edge case but does not normally prevent the application from functioning.        |
| Low        | Limited user impact, cosmetic behavior, or low-probability edge case.                                                  |

Risk prioritization considers:

* user impact;
* business impact;
* probability of failure;
* frequency of execution;
* detectability;
* dependency on external services;
* recoverability;
* platform differences.

---

# 3. Risk-Based Test Strategy

The highest-risk areas were prioritized for automated coverage.

| Area                        | Risk        | Test Layer        | Strategy                                                            |
| --------------------------- | ----------- | ----------------- | ------------------------------------------------------------------- |
| CMS bootstrap               | Critical    | API / Integration | Validate contract, runtime shape, error behavior and cache fallback |
| Dynamic block rendering     | Critical    | RNTL              | Validate supported blocks and unknown-block resilience              |
| Page composition            | High        | RNTL / E2E        | Validate Home/Menu rendering and user navigation                    |
| Operational controls        | High        | RNTL / E2E        | Validate maintenance, notices, updates and dismissal                |
| Cache/offline behavior      | High        | Integration       | Simulate network failure and validate stale-cache behavior          |
| Navigation / CMS links      | High        | RNTL / E2E        | Validate user-facing destinations                                   |
| Accessibility               | High        | RNTL / E2E        | Validate semantic roles, labels and interaction behavior            |
| CMS media                   | Medium      | Integration       | Validate URL resolution and unavailable media behavior              |
| Optional CMS fields         | Medium      | RNTL              | Validate safe rendering when data is missing                        |
| Platform behavior           | Medium/High | RNTL / E2E        | Validate platform-specific boundaries                               |
| Visual regressions          | Medium      | E2E / Visual      | Not fully automated in this assessment                              |
| Production CMS availability | Medium/High | E2E               | Treated as an environmental dependency                              |

The strategy deliberately places deterministic failure scenarios at the integration layer rather than relying on a live external service to fail during E2E execution.

---

# 4. Test Architecture

The mobile test architecture follows the application's main runtime path:

```text
Payload CMS
     |
     v
Content API
     |
     v
AppContentProvider
     |
     v
OperationalGate
     |
     v
CMS Page / Block Renderer
     |
     v
Navigation / User Journey
     |
     v
Maestro E2E
```

Testing is distributed across multiple layers.

## Component / Integration Layer

Implemented with:

* Jest
* React Native Testing Library

This layer validates:

* rendering;
* state transitions;
* CMS content handling;
* error states;
* cache behavior;
* operational controls;
* accessibility semantics;
* navigation behavior;
* resilience to malformed or incomplete data.

## Mobile E2E Layer

Implemented with:

* Maestro 2.10.0
* Android API 35 emulator

The E2E layer validates critical integrated user journeys.

Current journeys include:

* Home → Menu;
* operational alert dismissal.

The flows use stable application-level identifiers and state-based synchronization.

---

# 5. Why Each Test Layer Exists

## Jest / React Native Testing Library

This layer is used when deterministic control over application state is important.

Examples:

* CMS request failures;
* invalid API responses;
* cache fallback;
* stale content;
* unknown blocks;
* missing optional fields;
* update-policy variations;
* platform-specific branches.

These scenarios should not depend on an external CMS or device timing.

## Maestro

Maestro is used for critical integrated journeys where the quality signal depends on the application running as a real mobile application.

Examples:

* application startup;
* CMS-driven Home rendering;
* Home → Menu navigation;
* operational alert dismissal.

This provides confidence that multiple production layers work together.

---

# 6. High-Risk Production Boundaries

## 6.1 CMS Bootstrap

The bootstrap response is a critical dependency because it determines application configuration and operational state.

Tests cover:

* successful bootstrap;
* required request context;
* invalid response handling;
* unsupported contract versions;
* missing data;
* cache fallback;
* stale content.

The implementation does not require exact editorial text or CMS-generated IDs for structural contract validation.

This reduces test coupling to content authoring.

---

## 6.2 Dynamic Block Renderer

CMS-driven applications can evolve independently from the mobile application.

A new or unknown `blockType` must not crash the renderer.

Tests therefore verify:

* supported block types render;
* unknown blocks are handled safely;
* optional fields can be missing;
* empty content does not crash the screen;
* unavailable media does not crash rendering.

The objective is forward-compatible behavior rather than enumerating every possible future CMS block.

---

## 6.3 Page Composition

Home and Menu are critical user-facing CMS pages.

Tests validate:

* page availability;
* renderable block structure;
* content lists;
* navigation;
* user-visible outcomes.

The E2E layer verifies the integrated journey:

```text
Home
  ↓
CMS content
  ↓
Menu navigation
  ↓
Menu CMS content
```

---

## 6.4 Operational Controls

Operational state can override normal application behavior and therefore represents a high-risk boundary.

Covered scenarios include:

* maintenance mode;
* operational notices;
* store locator feature flags;
* required updates;
* recommended updates;
* update dismissal;
* missing store URLs;
* store-opening failures;
* retry behavior;
* analytics events associated with update prompts.

These behaviors are tested at the integration layer because they contain multiple state combinations that are faster and more deterministic to exercise there.

---

## 6.5 Cache and Offline Behavior

The application stores successful bootstrap content locally.

When a network request fails:

```text
Network request
      |
      +---- success ----> fresh CMS content
      |
      +---- failure
               |
               v
        valid cached data?
          /          \
        yes           no
         |             |
         v             v
   stale content    error state
```

Tests validate:

* successful caching;
* valid cache fallback;
* stale state;
* invalid cache rejection;
* missing cache;
* retry behavior.

The test strategy avoids fixed delays and instead controls asynchronous state explicitly.

---

# 7. Async and Lifecycle Strategy

Asynchronous behavior is tested using controlled promises, mocks and Testing Library async utilities.

The suite intentionally avoids:

* fixed `sleep` calls;
* arbitrary timeout increases;
* global retries;
* assertions based only on timing.

Application lifecycle behavior such as refresh when returning to the foreground is treated as a production boundary because an incorrect lifecycle implementation can produce stale content or duplicate requests.

---

# 8. Accessibility Strategy

Accessibility is treated as a functional quality attribute rather than only a visual concern.

The automated suite validates relevant semantics such as:

* accessible names;
* roles;
* alert semantics;
* button interaction;
* loading state;
* retry controls;
* dismissal controls;
* update controls.

Examples include:

```text
Loading content
Try loading the content again
Dismiss Aviso de cierre
Update now
Try again
```

The E2E suite also uses stable accessibility/test identifiers for critical application controls.

## Accessibility limitations

The assessment does not provide a complete accessibility audit.

The following remain residual risks:

* VoiceOver end-to-end validation;
* TalkBack end-to-end validation;
* full keyboard/accessibility focus audit;
* dynamic font-size matrix;
* complete WCAG mapping;
* color contrast validation;
* screen-reader announcement verification across physical devices.

These limitations are documented rather than represented as fully covered behavior.

---

# 9. Platform Strategy

Android is the currently validated mobile E2E platform.

Current validation environment:

```text
Platform: Android
API Level: 35
AVD: QA_Android35
Device: emulator-5554
Maestro: 2.10.0
```

The application contains platform-specific behavior, particularly around:

* store URLs;
* native navigation;
* device capabilities;
* rendering differences.

Platform-specific branches are therefore tested at the application boundary instead of mocking `Platform.OS` throughout the test suite.

## Second-platform strategy

The same business journeys should be executed on iOS using the same high-level flow:

```text
Launch
  ↓
Home
  ↓
CMS content
  ↓
Menu
  ↓
Menu content
```

The implementation should reuse:

* business-level scenarios;
* stable accessibility identifiers;
* test data;
* assertions based on user-visible outcomes.

Platform-specific selectors or assertions should only be introduced when the native implementation genuinely differs.

A complete physical-device and OS-version matrix is outside the scope of this assessment.

---

# 10. E2E Stability Strategy

The Maestro flows use **state-based synchronization** rather than fixed time delays.

For the Home → Menu journey, the test waits for:

```text
cms-page-home
```

rather than assuming that an earlier navigation element means CMS rendering has completed.

The Menu journey subsequently waits for:

```text
cms-page-menu
```

before validating Menu content.

The operational alert flow also waits for:

```text
cms-page-home
```

before validating the alert.

This produces the following synchronization model:

```text
Application launch
       ↓
CMS Home available
       ↓
Home content available
       ↓
User interaction
       ↓
CMS Menu available
       ↓
Menu content available
```

This is preferable to:

```text
Launch
  ↓
sleep 5 seconds
  ↓
assume application is ready
```

The test suite intentionally avoids fixed sleeps and global retries.

---

# 11. E2E Failure Observation

During development, a transient synchronization failure was observed in which an E2E assertion reached the Home screen before the CMS-driven screen had become available.

The affected flow subsequently passed:

* when executed independently;
* when the complete flow directory was rerun.

The synchronization strategy was then improved to wait directly for the functional CMS-driven screen instead of relying on an earlier navigation element.

This was treated as a synchronization/environmental risk.

The response was **not** to:

* weaken the assertion;
* increase arbitrary sleeps;
* add global retries;
* remove the scenario.

This preserves the diagnostic value of the E2E test.

---

# 12. E2E Reports and Failure Artifacts

Maestro is installed as an external CLI dependency rather than an npm package.

The repository exposes:

```bash
npm run test:e2e
```

and:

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

The JUnit report provides machine-readable execution results.

The test output directory is used for execution artifacts such as screenshots and related evidence, while the debug directory provides diagnostic information. Maestro documents these as separate output mechanisms.

The generated `reports/` directory is excluded from source control.

This allows the test suite to provide:

* machine-readable results;
* failure evidence;
* debugging information;
* CI integration capability.

---

# 13. Deterministic Failure Strategy

External CMS failure is not used as the primary mechanism for validating application error handling.

Instead, deterministic integration tests simulate:

* network errors;
* malformed responses;
* invalid cache;
* missing content;
* unknown blocks;
* unavailable media;
* retry conditions.

This provides faster and more reproducible failure validation.

The E2E layer remains focused on real integrated journeys.

The distinction is intentional:

```text
Integration tests
        |
        +--> deterministic failure scenarios

E2E tests
        |
        +--> real user journeys
```

This reduces environmental noise while preserving meaningful production coverage.

---

# 14. CMS and Test Data Strategy

The shared Payload CMS is treated as a **read-only dependency**.

Tests do not intentionally:

* modify CMS content;
* change production configuration;
* alter seed data;
* create unnecessary form submissions;
* depend on test-generated CMS state.

Live CMS data is appropriate for validating real integration behavior.

Deterministic fixtures and mocks are appropriate for:

* malformed responses;
* unavailable services;
* cache fallback;
* unknown content;
* optional fields;
* edge cases.

Assertions focus on structural behavior and user outcomes rather than fragile editorial content.

---

# 15. Test Independence

Tests are designed to be independently executable.

The suite avoids dependencies such as:

```text
Test A must run before Test B
```

or:

```text
Test A creates state required by Test B
```

Mocks and fixtures establish required state explicitly.

Maestro flows launch the application with a clean state where appropriate.

This reduces order-dependent failures and improves reproducibility.

---

# 16. Stable Selectors

Critical E2E controls use stable application-level identifiers.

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

Selectors represent meaningful application behavior.

The tests avoid:

* absolute coordinates;
* XPath-heavy selectors;
* generated DOM structures;
* private implementation details;
* fixed delays.

---

# 17. Baseline Test Inventory

Before the assessment changes, the repository contained:

```text
8 test suites
34 tests
```

The baseline coverage was approximately:

```text
Statements: 73.99%
Branches:   53.09%
Functions:  65.81%
Lines:      76.79%
```

The baseline established coverage for existing application behavior but left important production boundaries insufficiently exercised.

---

# 18. Added and Modified Test Inventory

The assessment added or expanded coverage around:

### Dynamic content

* `BlockRenderer`
* content blocks
* Hero block
* Promo rail
* shared blocks
* unknown block handling
* optional data

### Operational behavior

* maintenance state;
* update prompts;
* update dismissal;
* retry behavior;
* store URL handling;
* update analytics.

### Content links

* CMS destination handling;
* valid links;
* unsupported/invalid destinations.

### User-facing states

* loading;
* errors;
* retry;
* empty states.

### CMS and caching

* bootstrap;
* response validation;
* cache;
* stale content;
* invalid cache.

### E2E

* Home → Menu;
* operational alert dismissal.

---

# 19. Current Automated Test Baseline

The current Jest/RNTL suite contains:

```text
Test Suites: 13 passed, 13 total
Tests:       182 passed, 182 total
Snapshots:   0
```

Current coverage:

```text
Statements: 90.92%
Branches:   81.87%
Functions:  81.19%
Lines:      93.50%
```

Coverage increased substantially compared with the baseline.

However, coverage is not considered sufficient evidence by itself.

The additional tests were selected because they target production behavior and high-risk boundaries.

---

# 20. Coverage Interpretation

The project does not use a coverage threshold as a substitute for risk analysis.

A high coverage percentage can still miss:

* incorrect business behavior;
* invalid user journeys;
* accessibility failures;
* integration failures;
* platform-specific behavior;
* environmental failures.

Therefore:

```text
Coverage
   +
Risk analysis
   +
Behavioral assertions
   +
E2E journeys
   +
Failure diagnostics
```

are considered together.

---

# 21. Known Quality Risks

## 21.1 External CMS Availability

The application depends on a public CMS endpoint.

A CMS outage, network problem, deployment issue, or unexpected response can affect startup and content rendering.

Mitigation:

* timeout handling;
* cache fallback;
* stale state;
* user-facing error state;
* deterministic integration tests.

Residual risk remains because live E2E execution depends on external infrastructure.

---

## 21.2 CMS Contract Evolution

CMS-driven applications can receive new fields or block types without an equivalent mobile release.

Mitigation:

* structural contract validation;
* safe handling of unknown blocks;
* optional-field handling;
* avoidance of exact editorial assertions.

Residual risk remains for incompatible backend contract changes.

---

## 21.3 Platform Differences

Android is validated through the current Maestro implementation.

iOS behavior has not been fully executed as part of this local assessment environment.

Residual risk includes:

* native rendering differences;
* accessibility differences;
* navigation differences;
* store-link behavior;
* platform-specific lifecycle behavior.

---

## 21.4 Accessibility

Automated accessibility semantics are covered for selected critical controls.

A full assistive-technology audit has not been performed.

Residual risk remains for:

* VoiceOver;
* TalkBack;
* focus management;
* large text;
* contrast;
* announcements;
* physical-device behavior.

---

## 21.5 Visual Regression

The assessment does not include a dedicated visual regression framework.

Functional tests confirm that expected content and controls exist, but they do not detect every:

* spacing regression;
* typography regression;
* color regression;
* image-layout regression;
* responsive visual regression.

---

## 21.6 Production Outage Behavior

The application includes fallback and error handling, but production outage behavior can vary depending on:

* network conditions;
* cached data;
* device state;
* application lifecycle;
* backend response timing.

Integration tests provide deterministic coverage, but they cannot reproduce every real-world network condition.

---

# 22. Accessibility Limitations

The current test suite validates accessibility semantics where practical, but it does not claim full WCAG compliance.

The following are outside current automated coverage:

* complete WCAG 2.x audit;
* full screen-reader journey;
* VoiceOver physical-device validation;
* TalkBack physical-device validation;
* complete dynamic text-size matrix;
* color contrast scanning;
* accessibility focus traversal across every screen.

These are explicitly retained as residual risks.

---

# 23. Trade-offs

## Deterministic mocks vs live failure testing

**Decision:** Use deterministic mocks for failure scenarios.

**Reason:** External CMS failures are unpredictable and can produce flaky E2E results.

**Trade-off:** The tests do not reproduce every real network failure condition.

---

## Structural assertions vs exact editorial content

**Decision:** Prefer structural assertions.

**Reason:** CMS content can legitimately change without representing an application defect.

**Trade-off:** A test may not detect an editorial mistake that still conforms to the contract.

---

## Stable IDs vs text-only selectors

**Decision:** Use stable accessibility/test identifiers for critical controls.

**Reason:** Text can change due to editorial or localization changes.

**Trade-off:** Poorly designed IDs could become implementation-specific, so identifiers are kept meaningful and limited to important controls.

---

## Android-first E2E

**Decision:** Validate Android locally and document iOS as the second-platform strategy.

**Reason:** The available local validation environment is Android.

**Trade-off:** Full iOS execution remains unverified in this assessment environment.

---

## Integration-heavy failure coverage

**Decision:** Put most error/degradation combinations at the integration layer.

**Reason:** These scenarios require deterministic control and are more efficient outside device E2E.

**Trade-off:** The E2E layer does not exercise every possible failure state end-to-end.

---

# 24. Why No Global Retries Were Added

Global retries can hide:

* race conditions;
* synchronization defects;
* environmental instability;
* genuine application failures.

The assessment therefore avoids global retries.

When synchronization instability was observed, the test was improved to wait for the correct application state rather than automatically retrying the same assertion.

This preserves the signal provided by a failure.

---

# 25. Failure Diagnostics

The test strategy aims to make failures actionable.

Jest provides:

* assertion failures;
* stack traces;
* coverage information.

Maestro provides:

* JUnit results;
* execution artifacts;
* screenshots and related test output;
* debug logs.

The repository separates machine-readable reporting from diagnostic artifacts.

This supports both local investigation and future CI integration.

---

# 26. AI-Assisted Development

AI assistance was used during development for:

* test-case generation;
* test debugging;
* identifying missing edge cases;
* code-review suggestions;
* documentation drafting;
* troubleshooting test failures.

AI-generated suggestions were reviewed and adapted before inclusion.

Final test behavior, assertions, architecture decisions, and implementation choices remain subject to engineering review.

AI assistance was not treated as evidence that a scenario was correct.

---

# 27. Residual Risk

The following areas remain partially or fully outside the validated scope:

| Residual Risk                     | Status                        |
| --------------------------------- | ----------------------------- |
| Full iOS E2E execution            | Planned / strategy documented |
| Physical-device matrix            | Out of scope                  |
| Full VoiceOver/TalkBack audit     | Out of scope                  |
| Visual regression testing         | Out of scope                  |
| Production CMS outage testing     | Not directly controlled       |
| Load/performance testing          | Out of scope                  |
| CMS authoring workflow            | Out of scope                  |
| Full backend integrity validation | Outside mobile scope          |
| Full network-condition matrix     | Out of scope                  |
| Full device/OS matrix             | Out of scope                  |

These limitations are documented rather than hidden behind additional retries or weakened assertions.

---

# 28. Quality Conclusion

The mobile deliverable prioritizes high-risk production behavior through a layered strategy:

```text
Risk analysis
      ↓
Deterministic integration tests
      ↓
Component/accessibility validation
      ↓
CMS/cache resilience
      ↓
Critical mobile E2E journeys
      ↓
Machine-readable reports
      ↓
Failure diagnostics
```

The current automated baseline provides:

```text
13 test suites
182 tests
0 failing tests
90.92% statements
81.87% branches
81.19% functions
93.50% lines
```

The implementation emphasizes meaningful behavior over raw test quantity.

The remaining risks are explicitly documented, particularly around:

* iOS execution;
* physical devices;
* accessibility depth;
* visual regression;
* external CMS availability;
* broader platform coverage.

This allows the current test suite to provide a reproducible quality signal while clearly identifying areas requiring additional validation beyond the assessment scope.
