# Implementation Phases

**Assessment Timeline:** 5 phases, each building on prior work. Phase 1 is foundational; Phases 2–5 add coverage.

## Phase 1: Repo Scaffold & TypeScript Setup

**Status:** 🔄 **In Progress** (Commits 1–18)

**Objective:** Establish reproducible bootstrap, layered architecture, npm automation, initial domain schemas.

### Deliverables
- [x] Two independent repos (fork + new)
- [x] TypeScript strict mode (`exactOptionalPropertyTypes`)
- [x] ESLint layer boundaries (domain/application/infrastructure)
- [x] npm scripts (`setup:all`, `contracts:sync`, `contracts:check`)
- [x] Zod envelope v1.1 (A1, A2, A3)
- [x] PayloadHttpAdapter (fetch-based)
- [x] Setup scripts (env, emulator, sync, check)
- [x] A1/A2/A3 envelope tests (3 test files)
- [x] Documentation scaffold (QA_INDEX, 00-challenge, 01-contracts, 02-conventions, 03-gates, 05-architecture)
- [x] OpenWiki config + AGENTS.md
- [x] .env.example

### Key Metrics
- **Commits:** 18 (granular, third-party-bisectable)
- **Test files:** 2 (A1-A2, A3)
- **Docs:** 7 markdown files
- **npm scripts:** 12 (setup, sync, check, test, lint, typecheck, etc.)

### Gate Criteria
- `npm run typecheck` ✅
- `npm run lint` ✅
- `npm test` ✅ (A1, A2, A3 pass)
- `npm run contracts:check` ✅ (drift gate ready)

---

## Phase 2: API & Contract Tests (Synchronized)

**Status:** 🔄 **In Progress** (contract sync + schema generation complete, synchronized with automation repo)

**Objective:** Synchronize contract infrastructure with automation repo. Fetch OpenAPI, generate Zod schemas, establish drift detection.

### Deliverables (Phase 2, Mobile Context)
- [x] OpenAPI snapshot synchronized (VERSION hash: 9b4ddfb4)
- [x] Zod schemas generated (bootstrap, pages) — identical to automation
- [x] `contracts:check` operational (pre-push drift gate)
- [x] Risk model + fixtures guidance + DOD documented (shared across repos)
- [x] Defect policies established (known-failures.md)

### Mobile-Specific Phase 3 Scope
- RNTL component + integration tests (C1, C3, D1–D3, E1, F1–F3, G1, G3, H1)
- BlockTypeRegistry, navigation resolver, async/cache, accessibility
- Maestro E2E setup (Phase 4)

### Gate Criteria
- `npm run typecheck` ✅
- `npm run lint` ✅
- `npm test` ✅ (A1–A3 from Phase 1)
- `npm run contracts:check` ✅ (VERSION: 9b4ddfb4)

---

## Phase 3: RN Component & Integration Tests

**Status:** 🔲 **Planned**

**Objective:** RNTL coverage at high-risk boundaries. BlockTypeRegistry, navigation, async/cache, accessibility, platform branching.

### Risk Coverage
- **C1, C3:** Dynamic render + forward compatibility (unknown blocks, optional fields)
- **D1–D3:** Destination resolver (CMS links, deep links, external fallback)
- **E1:** Empty arrays (no crash)
- **F1–F3:** Async, cache, offline (fake timers, no sleeps)
- **G1, G3:** Accessible names, large text truncation
- **H1:** Platform-aware assertions

### Expected Deliverables
- [ ] BlockTypeRegistry + fallback component
- [ ] Bootstrap controller
- [ ] Destination resolver (URL routing)
- [ ] Alert/operational controls
- [ ] Media URL resolver (relative + absolute)
- [ ] 12–15 RNTL test files
- [ ] Fake timer utility for async tests
- [ ] Semantic queries + accessibility helpers

### Estimated Effort
- Commits: 20–25
- Test files: 12–15
- Lines of code: 3000–4000
- Duration: 3–4 days

---

## Phase 4: Mobile E2E (Maestro, Android Primary)

**Status:** 🔲 **Planned**

**Objective:** User journeys on Android emulator. One complete flow per risk. iOS strategy documented (macOS host, same flows).

### Risk Coverage
- **D1–D2:** CMS-driven navigation (Home → Menu/Privacy)
- **F2:** Deterministic degradation (network intercept at boot)
- **G1:** Accessibility IDs stable; no fixed sleeps
- **H2:** Android back gesture asserted

### Expected Deliverables
- [ ] Maestro flows (YAML format)
- [ ] Emulator boot automation (Phase 1 updated)
- [ ] Artifact capture (screenshots, logs, video)
- [ ] iOS strategy doc (e2e/maestro/README.md)
- [ ] 3–4 Maestro journeys
- [ ] JUnit XML reporter for E2E

### Estimated Effort
- Commits: 12–15
- Maestro flows: 3–4
- Duration: 1–2 days (if emulator available)

---

## Phase 5: Playwright Web E2E & Accessibility

**Status:** 🔲 **Planned**

**Objective:** Browser testing on https://payload-website-consumer.vercel.app/. Journeys + interception + a11y assertions.

### Risk Coverage
- **G1:** Executable a11y assertion (names, roles, labels)
- **D1–D2:** User-facing CMS navigation
- **E2:** Media URL rendering

### Expected Deliverables
- [ ] Playwright test setup (chromium primary, multi-browser doc)
- [ ] Home + Menu/Privacy journey
- [ ] One intercepted request (deterministic degradation)
- [ ] Accessibility assertion (scan + manual checks)
- [ ] Trace + screenshot on failure
- [ ] 2–3 Playwright test files
- [ ] HTML report + JSON for CI

### Estimated Effort
- Commits: 8–12
- Test files: 2–3
- Duration: 1–2 days

---

## Defect Report & Wrap-Up

**Status:** 🔲 **Planned** (after Phase 2)

### Deliverables
- [ ] `docs/defects/DEF-001.md` (real or demonstrable defect)
- [ ] Reproducible command in test file (`test.failing`)
- [ ] Cross-link: test → DEF-001 → OpenAPI divergence (if A4)
- [ ] Known-failures policy documented
- [ ] README inventory (baseline vs added)

---

## Phase Completion Criteria

Each phase completes when:
1. All commits merged to main/master
2. All gate checks pass (`typecheck`, `lint`, `test`, `contracts:check`)
3. `docs/08-phases.md` updated with status
4. `docs/ai-log.md` appended with phase summary (tools, decisions, artifacts)
5. Defect report updated (if new defects found)

---

## Timeline Estimate

| Phase | Commits | Duration | Total |
|-------|---------|----------|-------|
| 1 (now) | 18 | 1 day | 1 day |
| 2 | 15–20 | 2–3 days | 3–4 days |
| 3 | 20–25 | 3–4 days | 6–8 days |
| 4 | 12–15 | 1–2 days | 7–10 days |
| 5 | 8–12 | 1–2 days | 8–12 days |
| **Total** | **73–90** | — | **8–12 days** |

*(Estimates assume continuous work. Parallel work on mobile + automation repos possible.)*

---

## Risk Backlog by Phase

| Risk | Phase | Type | Notes |
|------|-------|------|-------|
| A1, A2 | 1 | Envelope | ✅ Done |
| A3 | 1 | Envelope (forward compat) | ✅ Done |
| A4 | 2 | OpenAPI divergence (defect hunting) | Key risk; expect DEF-001 here |
| B1, B2, B3 | 2 | Delivery context | Bootstrap targeting |
| C1, C3 | 3 | RN render | Dynamic blocks, optional fields |
| D1, D2, D3 | 3–4 | Navigation | CMS links, deep links, fallback |
| E1, E2 | 2–3 | Content edge cases | Empty arrays, media URLs |
| F1, F2, F3 | 3 | Async/cache/offline | Fake timers, no sleeps |
| G1, G3 | 3–5 | Accessibility | Names, labels, large text |
| H1, H2 | 3–4 | Platform branching | iOS/Android divergence |
| G2 | — | Residual (not automated) | Touch targets (manual) |
| iOS-only | 4 | Strategy doc | Same Maestro flows, macOS host |

---

**Generated during Phase 1 of the Senior QA Engineer Assessment.**  
Updated as phases progress. See `ai-log.md` for phase boundaries.
