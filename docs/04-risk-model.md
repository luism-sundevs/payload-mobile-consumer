# Risk Model — Quality Strategy as Code

**Framework:** Bounded-context taxonomy + `Blast × Change × Detectability` scoring (Risk A1–I5).

## Scoring Methodology

- **Blast Radius (B):** 1 (single screen) · 2 (multi-screen / one platform) · 3 (whole app / both platforms / first paint)
- **Change Frequency (C):** 1 (frozen) · 2 (per release) · 3 (CMS-editorial / remote config, no deploy)
- **Detectability (D):** 1 (dev-obvious) · 2 (manual-catchable) · 3 (silent, production-only)
- **Score = B × C × D → 1..27**
- **Thresholds:** `≥12` mandatory automation · `6..11` automate-if-cheap · `≤5` documented residual

## Bounded Contexts

| Ctx | Topic | Automation Tier |
|-----|-------|-----------------|
| A | Contract compatibility | Mandatory |
| B | Delivery context (platform, market, audience, appVersion) | Mandatory |
| C | RN composition & async rendering | Mandatory |
| D | Navigation & destination resolution | Mandatory |
| E | Dynamic/optional/malformed/future content | Mandatory |
| F | Network/cache/offline/nextChangeAt | Mandatory |
| G | Accessibility/large text/touch | Mandatory |
| H | iOS/Android divergence | Mandatory |
| I | E2E reliability (infrastructure) | Mitigation |

## Product Risk Table (23 Risks)

| ID | Risk | Ctx | B | C | D | Score | Tier | Status |
|----|------|-----|---|---|---|-------|------|--------|
| A1 | `contractVersion` not `1.1` accepted silently | A | 3 | 1 | 3 | 9 | automate-if-cheap | ✅ A1-A2 tests |
| A2 | Required top-level keys missing/renamed | A | 3 | 1 | 3 | 9 | automate-if-cheap | ✅ A1-A2 tests |
| A3 | Additive field breaks over-strict parser | A | 3 | 3 | 2 | 18 | **mandatory** | ✅ A3 tests |
| A4 | OpenAPI ↔ runtime divergence | A | 2 | 2 | 3 | 12 | **mandatory** | 🔲 A4 defect hunting |
| B1 | Wrong platform content delivered | B | 3 | 2 | 2 | 12 | **mandatory** | ✅ B1 tests |
| B2 | `appVersion` gating fails | B | 2 | 2 | 3 | 12 | **mandatory** | ✅ B2-B3 tests |
| B3 | `market`/`audience` ignored | B | 2 | 2 | 3 | 12 | **mandatory** | ✅ B2-B3 tests |
| C1 | Unknown `blockType` crashes renderer | C | 3 | 3 | 2 | 18 | **mandatory** | 🔲 Phase 3 |
| C2 | Bootstrap/render race | C | 3 | 1 | 3 | 9 | automate-if-cheap | 🔲 Phase 3 |
| C3 | Missing optional field rendered as text | C | 3 | 3 | 2 | 18 | **mandatory** | 🔲 Phase 3 |
| D1 | CMS link → non-existent route silent no-op | D | 2 | 3 | 3 | 18 | **mandatory** | 🔲 Phase 3 |
| D2 | `casamaiz://` deep link fails | D | 2 | 2 | 3 | 12 | **mandatory** | 🔲 Phase 3 |
| D3 | External website fallback silent | D | 2 | 2 | 3 | 12 | **mandatory** | 🔲 Phase 3 |
| E1 | Empty array where UI expects content | E | 2 | 3 | 2 | 12 | **mandatory** | 🔲 Phase 3 |
| E2 | Malformed media URL not handled | E | 2 | 2 | 3 | 12 | **mandatory** | ✅ E2 tests |
| F1 | `nextChangeAt` expired, stale cache served | F | 2 | 2 | 3 | 12 | **mandatory** | ✅ F1 tests |
| F2 | Offline launch w/o cache → blank | F | 3 | 1 | 2 | 6 | automate-if-cheap | 🔲 Phase 3 |
| F3 | Malformed cache crashes render | F | 3 | 2 | 3 | 18 | **mandatory** | 🔲 Phase 3 |
| G1 | Missing accessible name | G | 2 | 2 | 3 | 12 | **mandatory** | 🔲 Phase 3 |
| G2 | Touch target below minimum | G | 2 | 1 | 3 | 6 | automate-if-cheap | ❌ Residual |
| G3 | Large text truncates CMS content | G | 2 | 2 | 3 | 12 | **mandatory** | 🔲 Phase 3 |
| H1 | `Platform.OS` branch diverges | H | 2 | 2 | 3 | 12 | **mandatory** | 🔲 Phase 3 |
| H2 | Android back breaks nav stack | H | 2 | 2 | 3 | 12 | **mandatory** | 🔲 Phase 4 |

**Counts:** 17 mandatory · 4 automate-if-cheap · 2 residual candidates.

## Defect Hunting Ground (A4)

**Risk A4 (OpenAPI ↔ runtime divergence)** is the primary detection engine for Phase 2.

**Strategy:**
1. Snapshot `openapi.json`; extract every constraint on `platform`, `market`, `audience`, `appVersion`.
2. Build case matrix: valid, boundary, off-enum, wrong-type, missing, extra.
3. Run against runtime; capture status + shape.
4. Classify:
   - Runtime accepts what OpenAPI forbids → contract stricter than reality (documentation debt).
   - Runtime rejects what OpenAPI permits → runtime stricter than contract (**real defect** → DEF-001).
   - Runtime returns undocumented shape → undocumented behavior (drift).
5. Preserve evidence as executable tests:
   - Jest `test.failing(...)` with `// DEFECT: DEF-001`.
   - `docs/defects/known-failures.md` policy + list.

## Infrastructure Risks (I1–I5)

| ID | Infra risk | Mitigation |
|----|------------|-----------|
| I1 | Android emulator boot flakiness | Deterministic AVD config; failure artifacts; no retries as first resort. |
| I2 | Metro stale code | `--reset-cache` documented recovery. |
| I3 | Maestro timing races | `extendedWaitUntil` with semantic anchors; no fixed sleeps. |
| I4 | Live CMS network variability | Live API tests read-only; deterministic scenarios mocked. |
| I5 | Contract drift between repos | `npm run contracts:check` pre-push gate. |

## Not Automated — Residual

| ID / Topic | Why not automated | Mitigation |
|------------|------------------|-----------|
| G2 Touch target size | RNTL cannot measure pixels; Maestro cannot assert geometry without layout overfit. | Documented limitation; manual heuristic in PR review. |
| iOS-only behaviors (modal, `UIMenu`, Dynamic Type rendering) | No iOS simulator on Windows. | Same Maestro flows run on macOS; documented strategy. |
| Editorial copy correctness | Content quality is CMS-team owned; asserting copy creates brittle tests. | Out of scope by design. |
| Pixel-diff visual regression | Snapshots explicitly discouraged by the challenge. | Playwright trace + screenshot on failure; no pixel baseline. |

---

**Generated during Phase 2 of the Senior QA Engineer Assessment.**
