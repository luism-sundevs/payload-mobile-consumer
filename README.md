# Casa Maíz Mobile — QA Assessment

Native React Native application for iOS and Android, powered by the versioned Payload CMS content API.

**Phase 1 Status:** ✅ **Repo scaffold complete** (TypeScript strict, ESLint layers, Zod envelope v1.1, npm automation).

## This Repository's Role

This fork implements the **mobile testing layer** of a two-repo QA solution for Casa Maiz:

- **This repo** (`payload-mobile-consumer` + `assessment/camilo_artunduaga` branch):
  - RNTL component/integration tests
  - Maestro E2E on Android (Phase 4+)
  - Accessibility assertions
  - Layered architecture (domain/application/infrastructure)

- **Separate repo** (`qa-automation`):
  - API/contract tests
  - Playwright web E2E
  - OpenAPI schema sync & drift detection
  - Same Zod envelope types (coordinated via `npm run contracts:sync`)

## Phase 1 Deliverables

✅ **Reproducible Setup:**
```bash
npm run setup:all        # Full bootstrap: env → tools → contracts → typecheck
```

✅ **Automation Infrastructure:**
- Zod v1.1 envelope validation (A1, A2, A3)
- PayloadHttpAdapter (fetch-based, no axios)
- Android emulator bootstrap (idempotent)
- Contract sync + drift detection

✅ **Quality Gates:**
```bash
npm run typecheck        # TypeScript strict
npm run lint             # ESLint layer boundaries
npm test                 # Jest tests (A1/A2/A3 envelope validation)
npm run contracts:check  # OpenAPI drift detection
```

✅ **Documentation:**
- `docs/QA_INDEX.md` — Entry point for humans and agents
- `docs/00-challenge.md` — Challenge scope + constraints
- `docs/02-conventions.md` — Naming, layers, imports
- `docs/03-gates.md` — Merge/push gates
- `docs/05-architecture.md` — Hexagonal, SOLID, testability
- `docs/08-phases.md` — Timeline, risk backlog, completion
- `AGENTS.md` — AI agent guidance

## What the App Demonstrates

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
- Android Studio with SDK 36 and Java 17+ (for React Native 0.86)
- macOS with Xcode + CocoaPods (for iOS)
- Ruby + Bundler (for `Gemfile.lock`)

## Installation

```bash
npm ci                   # Install locked dependencies
npm run setup:all        # Bootstrap environment (runs setup:env → setup:tools → contracts:sync → typecheck)
```

This configures:
- `.env` from `.env.example` (if missing)
- Android emulator (if on Windows, creates `assessment-avd`)
- Contracts sync (fetches OpenAPI, validates hash)

## Running the App

Start Metro:
```bash
npm start
```

Run on Android or iOS (in another terminal):
```bash
npm run android
npm run ios
```

## Phase 1 Quality Checks

```bash
# All gates must pass before push
npm run typecheck         # TypeScript strict mode
npm run lint              # ESLint, layer boundaries
npm test                  # Jest tests (A1, A2, A3 envelope validation)
npm run contracts:check   # Contract drift detection
```

## Baseline vs Phase 1 Additions

### Baseline (Already in Repo)
- RN app (`src/App.tsx`, navigation, blocks)
- RNTL tests (`__tests__/`, `test/`)
- Metro config, native modules

### Phase 1 Additions (This Assessment)
- `src/domain/envelope.ts` — Zod v1.1 validation
- `src/infrastructure/http/payload-http-adapter.ts` — fetch-based HTTP client
- `src/infrastructure/ports/http-client.port.ts` — HttpClientPort interface
- `scripts/setup-env.ts`, `setup-emulator.ts`, `sync-contracts.mjs`, `check-contracts.ts`
- `__tests__/domain/A1-A2-envelope-validation.spec.ts`, `A3-additive-fields.spec.ts`
- `eslint.config.ts` — Layer boundary enforcement
- `openwiki.config.ts` — Documentation rendering
- `contracts/generated/` — Zod schemas (stubs in Phase 1, generated in Phase 2)
- `docs/` scaffold — 7 markdown files
- `AGENTS.md` — AI agent guidance
- npm scripts — `setup:all`, `contracts:sync`, `contracts:check`, `test:ci`

## Phase 2+ Roadmap

- **Phase 2:** API & contract tests (A4 defect hunting, B1–B3 targeting, E2 media, F1 scheduling)
- **Phase 3:** RN component tests (C1, C3 dynamic render; D1–D3 navigation; F1–F3 async/cache; G1, G3 accessibility; H1 platform branching)
- **Phase 4:** Maestro E2E (Android primary, iOS strategy documented)
- **Phase 5:** Playwright web E2E + accessibility

See `docs/08-phases.md` for full timeline and risk backlog.

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `CMS_URL` | `https://payload-cms-poc-seven.vercel.app` | Versioned content API |
| `WEBSITE_URL` | Public website consumer | Web fallback |
| `CMS_REQUEST_TIMEOUT_MS` | `10000` | Network timeout (ms) |
| `DEFAULT_MARKET` | `MX` | Market for targeting |
| `ENABLE_ANALYTICS` | `false` | PostHog integration |
| `POSTHOG_PROJECT_TOKEN` | Empty | PostHog token |

## Deep Links

The `casamaiz://` scheme supports:
- `casamaiz://`
- `casamaiz://menu`
- `casamaiz://reservas`
- `casamaiz://reorder`
- `casamaiz://legal/:key`

## Offline Behavior

Successful CMS responses are cached with their next scheduled transition. Failed requests return valid cached content (marked offline). Expired/malformed entries are discarded.

## Troubleshooting

- **Stale code:** `npm start -- --reset-cache`
- **iOS native modules:** `cd ios && bundle exec pod install`
- **Android emulator + local CMS:** Use `10.0.2.2` instead of `localhost`
- **Environment changes:** Restart Metro and rebuild

## Documentation

Start with `docs/QA_INDEX.md`. Key files:

- `docs/QA_INDEX.md` — Table of contents
- `docs/02-conventions.md` — Code standards, layer rules
- `docs/03-gates.md` — Quality gates (typecheck, lint, test, contracts:check)
- `docs/05-architecture.md` — Architecture patterns, SOLID principles
- `AGENTS.md` — AI agent guidance (how to extend, commit discipline)

Run `npm run docs:serve` to preview docs locally.

## AI Tool Usage

This assessment uses AI agents for assistance. See `docs/ai-log.md` for:
- Tools used (fs_write, str_replace, execute_pwsh, etc.)
- Decisions made (TypeScript strict, Zod `.passthrough()`, fetch-based HTTP, etc.)
- Artifacts created (schemas, adapters, tests, docs)
- Phase boundaries and traceability

---

**Phase 1 Completed:** 2026-09-21  
**Next:** Phase 2 (API & Contract Tests, A4 defect hunting)  
**Questions?** See `AGENTS.md` or `docs/QA_INDEX.md`

