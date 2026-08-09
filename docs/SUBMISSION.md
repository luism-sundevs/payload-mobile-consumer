# Submission Record

## Scope and Architecture

This repository owns the native Casa Maiz consumer: React Native component and
integration tests, accessibility assertions, cache/offline behavior, CMS
composition, and a small Android Maestro journey slice. CMS transport and
contract validation remain in the companion API/web automation repository.

`src/api` owns runtime CMS/form contracts and cache behavior; `src/context`
owns content loading; `src/navigation` resolves native and deep-link routes;
`src/components` renders reusable CMS blocks and accessible states; and
`__tests__` verifies user-visible component and integration behavior.

## Risk Model and Test Strategy

The highest risks are incompatible or optional CMS content, stale offline
content, broken CMS actions, inaccessible dynamic controls, and native
recovery from unavailable content. Jest and React Native Testing Library cover
those deterministic concerns below the device layer. Maestro covers only
high-value Android flows that cross launch, CMS delivery, rendering, native
navigation, deep links, and visible error recovery.

## Tradeoffs and Limitations

Android is the locally executed E2E target on Windows. The same Maestro
identifiers and flows are intended for iOS execution from macOS, but Xcode and
the Apple simulator are unavailable in this environment. Automated
accessibility checks validate roles, labels, and operability; screen-reader
focus order, every dynamic-type size, contrast, and localization require
targeted manual specialist checks.

Tests use a public read-only CMS. This avoids shared-state mutation but means
the delivery environment remains an external dependency. API contract coverage
is deliberately delegated to the companion repository to avoid duplicate,
less-deterministic assertions.

## Defects and Evidence

The Android unavailable-content flow uses a local read-only `503` server and
does not alter the shared CMS. The API/web repository tracks the known CMS
market/audience validation and media-error-schema defects as executable
expected failures. On 2026-08-08, `npm run typecheck`, `npm run lint`, and
`npm run test:ci` passed; the Jest suite completed with 39 passing tests.
Maestro evidence remains under `reports/maestro/` and is tracked separately as
the in-progress Part 4 work.

## AI Usage

AI assistance was used to accelerate implementation and documentation. The
resulting code, test choices, and assertions were reviewed against repository
standards and validated through the documented quality gates.