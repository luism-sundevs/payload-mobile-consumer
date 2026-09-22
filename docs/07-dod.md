# Definition of Done

**Phase 2: API & Contract Tests**

## Completion Checklist

- [ ] Two independent repos; each installs + type-checks + runs with documented Windows commands.
- [ ] API tests read-only against the published CMS.
- [ ] **Envelope validation (A1, A2, A3):** contractVersion "1.1", required keys, additive fields tolerated.
- [ ] **Bootstrap platform targeting (B1):** ios/android content separation, alerts, navigation, featureFlags.
- [ ] **Delivery context gating (B2, B3):** appVersion semantic versioning, market/audience filtering.
- [ ] **Media URL validation (E2):** absolute/relative paths, encoding, 404 handling.
- [ ] **Cache boundary reasoning (F1):** nextChangeAt parsing, expiry calculation, TTL derivation.
- [ ] **OpenAPI divergence detection (A4):** test.failing cases, DEF-001 evidence link.
- [ ] **TypeScript strict mode:** `npm run typecheck` → 0 errors.
- [ ] **ESLint boundaries:** `npm run lint` → 0 violations (domain/application/infrastructure isolation).
- [ ] **Test execution:** `npm test` → all passing (or known-failures marked `test.failing`).
- [ ] **Contract drift gate:** `npm run contracts:check` operational (pre-push validation).
- [ ] **Documentation set (identical IDs, repo-scoped):**
  - [ ] `docs/04-risk-model.md` — 23 product risks with scoring, bounded contexts, defect hunting strategy.
  - [ ] `docs/06-fixtures.md` — Fixture locations, mock strategies, when to mock vs live.
  - [ ] `docs/07-dod.md` (this file).
  - [ ] `docs/defects/DEF-001.md` — Defect report (if real defect found), else template.
  - [ ] `docs/defects/known-failures.md` — Policy for `test.failing`, list of known issues.
  - [ ] `docs/08-phases.md` — Updated Phase 2 status.
  - [ ] `docs/ai-log.md` — Phase 2 session summary (tools, decisions, artifacts).
- [ ] **Failure handling:**
  - [ ] Non-zero exit on required failure (jest + playwright default).
  - [ ] Meaningful error messages (avoid silent failures).
  - [ ] Machine-readable reports (`jest-junit`, Playwright JSON/HTML).
- [ ] **No secrets/transient committed:**
  - [ ] `.env`, `.env.local` not committed (`.env.example` provided).
  - [ ] `node_modules/`, `dist/`, `reports/` in `.gitignore`.
  - [ ] `.kiro/`, `.github/` not committed (local/CI only).
- [ ] **Artifacts in English** — all code, comments, docs in English.

---

**Generated during Phase 2 of the Senior QA Engineer Assessment.**
