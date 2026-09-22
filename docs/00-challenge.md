# Challenge Brief

**Senior QA Engineer Technical Assessment**

## Objective

Deliver a **production-minded, layered automated quality solution** across two coordinated codebases for Casa Maiz restaurant mobile and web experiences powered by Payload CMS.

## Scope

### In Scope
- ✅ **Mobile (this repo):** RNTL component/integration tests + Maestro E2E + accessibility assertions
- ✅ **Automation (separate repo):** TypeScript API/contract tests + Playwright web E2E
- ✅ **Documentation:** Risk model, architecture, defect report, AI tooling log
- ✅ **Quality Strategy:** 23 product risks, 17 mandatory automation targets
- ✅ **Reproducible Setup:** npm-based, Windows/macOS/Linux compatible

### Out of Scope
- ❌ Manual test cases
- ❌ Postman collections without assertions
- ❌ Record-and-playback flows
- ❌ Page Object hierarchies
- ❌ Snapshot-only tests
- ❌ CI pipelines (local execution only; optional bonus if added)

## Key Constraints

| # | Constraint | Rationale |
|---|---|---|
| 1 | Two repos: fork + new detached | Clean history per layer |
| 2 | Windows host, Android primary | Maestro native support; iOS documented strategy |
| 3 | npm in both repos | `npm ci`, lockfiles committed, third-party reproducibility |
| 4 | Zod for validation | Strict requirements, additive field tolerance |
| 5 | Machine-readable reports | JUnit XML + Playwright JSON/HTML for CI/tooling integration |
| 6 | Local execution only | No CI deployment required (README is the contract) |
| 7 | CMS read-only | No mutations; testing only consumes published content |
| 8 | Contracts synced, not imported | No cross-repo imports; drift detected by hash |
| 9 | Defect hunting on OpenAPI ↔ runtime divergence | Contract truth = `openapi.json` |
| 10 | OpenWiki + committed markdown | Code is truth; OpenWiki is view layer |

## Deliverables

### 1. Quality Strategy as Code
- Risk model table (23 risks × [Blast, Change, Detectability] scoring)
- Test file naming by risk ID (e.g., `A3-additive-fields.spec.ts`)
- Layer mapping (which tests belong in API, RNTL, Maestro, Playwright)

### 2. API & Contract Testing
- Envelope validation (v1.1 support, additive fields tolerated)
- Bootstrap + delivery context (platform, market, audience, appVersion)
- OpenAPI divergence detection (defect hunting ground)
- Media URL validation, `nextChangeAt` formatting

### 3. RN Component & Integration Testing
- Block registry + renderer for unknown blocks
- Bootstrap controller, alerts, destination resolver
- Async/lifecycle/cache with `jest.useFakeTimers()` (no fixed sleeps)
- Platform-aware assertions (mocked at boundary only)
- Accessibility: names, roles, labels, intentional test IDs

### 4. Mobile E2E (Maestro, Android Primary)
- One complete journey (Home → Menu/Privacy via CMS-driven controls)
- Deterministic degradation (network intercept at boot)
- Stable accessibility IDs; no fixed sleeps; failure artifacts
- Android hardware back gesture asserted
- iOS strategy documented (same flows, macOS host)

### 5. Playwright Web E2E
- Home + Menu/Privacy navigation via user-facing selectors
- One intercepted request + safe recovery
- Executable accessibility assertion (≥1 behavior)
- Trace + screenshot on failure

### 6. Documentation Set
- `docs/` markdown (0–8, defects, ai-log)
- OpenWiki config committed, no external setup
- `AGENTS.md` at repo root for AI guidance
- README documents baseline vs additions, trade-offs, AI tooling usage

### 7. Defect Report
- `docs/defects/DEF-001.md` with reproducible evidence
- Known-failures policy (`docs/defects/known-failures.md`)
- Preferred: real defect from OpenAPI divergence (A4) with `test.failing` cross-link

### 8. Accessibility
- ≥2 executable assertions across RN and web
- Limitation statement for G2 (touch targets) and iOS-only behaviors

## Success Criteria

- [ ] Both repos clone + `npm run setup:all` succeed
- [ ] TypeScript strict, ESLint boundaries, Zod v1.1 envelope
- [ ] 17 mandatory risks have automation (check `04-risk-model.md`)
- [ ] `npm run contracts:check` detects drift
- [ ] `npm test` + `npm run test:web` return non-zero on failure
- [ ] `docs/` complete + OpenWiki renders locally
- [ ] Defect report with automated evidence + known-failures policy
- [ ] All artifacts in clear English
- [ ] Granular commits (18 commits minimum) for third-party bisection

## CMS Endpoints (Read-Only)

- **Main:** `https://payload-cms-poc-seven.vercel.app`
- **API Docs:** `https://payload-cms-poc-seven.vercel.app/api/docs`
- **OpenAPI:** `https://payload-cms-poc-seven.vercel.app/api/openapi.json`
- **Content API:** `https://payload-cms-poc-seven.vercel.app/api/content/v1`
- **Web Consumer:** `https://payload-website-consumer.vercel.app/`

## Next Steps

See `08-phases.md` for phased execution timeline and current progress.

---

**This document is part of the Senior QA Engineer Technical Assessment.**  
For architecture details, see `05-architecture.md`.  
For risk strategy, see `04-risk-model.md`.
