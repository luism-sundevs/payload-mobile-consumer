# Agent Guidance

This file guides AI agents working in this repository.

## Entry Point

**Always start here:** `docs/QA_INDEX.md`

This is the table of contents for all documentation. All code is traceable to risk IDs defined in `docs/04-risk-model.md`.

## Key Principles

### Code is Truth; OpenWiki is Memory

- **Code:** The actual implementation, tests, and schemas
- **Docs:** `docs/**/*.md` (committed, version-controlled)
- **OpenWiki:** Renders `docs/` as a searchable site (`npm run docs:serve`)
- **Never edit documentation in OpenWiki UI** — edit markdown in the repo instead

### Layered Architecture

Three layers enforced via ESLint boundaries:

1. **Domain** (`src/domain/`) — Zod schemas, pure validation, no I/O
2. **Application** (`src/application/`) — Use-cases, facades, orchestration
3. **Infrastructure** (`src/infrastructure/`) — HTTP, drivers, reporters

**Rule:** Domain cannot import infrastructure. Application cannot import drivers. Enforce via `eslint.config.ts`.

### Contracts: Sync, Never Hand-Edit

- `contracts/openapi.snapshot.json` — Generated from `https://payload-cms-poc-seven.vercel.app/api/openapi.json`
- `contracts/generated/bootstrap.schema.ts`, `pages.schema.ts` — Generated Zod schemas
- `contracts/VERSION` — SHA256 hash of snapshot (drift detection)

**Never hand-edit generated files.** Always run:
```bash
npm run contracts:sync
```

### Test Files Named by Risk ID

Every test file is named after a product risk from `docs/04-risk-model.md`:

```
A3-additive-fields.spec.ts        → Risk A3
C1-unknown-block-type.test.tsx     → Risk C1
F1-next-change-at.test.ts          → Risk F1
```

This binds the quality strategy to the test suite.

### Known Failures Preserved

Tests marked `test.failing(...)` are intentional:

```typescript
test.failing("A4: OpenAPI divergence in platform enum", () => {
  // DEFECT: DEF-001
  // Runtime accepts platform='web' but schema forbids it
});
```

See `docs/defects/known-failures.md` for policy. **Do not weaken passing assertions to hide failures.**

## Setup Scripts

Third parties bootstrap via:

```bash
npm run setup:all         # Full: env + tools + contracts + typecheck
npm run contracts:sync    # Fetch OpenAPI, generate Zod, write VERSION
npm run contracts:check   # Verify no drift
```

All scripts are in `scripts/` and safe to run repeatedly (idempotent).

## Gates Before Commit

```bash
npm run typecheck         # TypeScript strict
npm run lint              # ESLint no violations
npm test                  # Jest tests pass
npm run contracts:check   # No contract drift
```

All must exit 0. See `docs/03-gates.md` for details.

## Phases & Progress

- **Phase 1** (now): Scaffold, TypeScript, ESLint, npm scripts, Zod schemas
- **Phase 2:** API & contract tests (A1–A4, B1–B3, E2, F1)
- **Phase 3:** RN component & integration tests (C1, C3, D1–D3, E1, F1–F3, G1, G3, H1)
- **Phase 4:** Mobile E2E (Maestro, Android primary)
- **Phase 5:** Playwright web E2E + accessibility

See `docs/08-phases.md` for current status.

## AI Log (Phase Boundaries)

`docs/ai-log.md` captures one entry **per phase**, not per session or commit.

When completing a phase:
1. Update `docs/08-phases.md` (phase status)
2. Append entry to `docs/ai-log.md` (tools used, decisions, artifacts)
3. Commit message: `docs(phase-N): ai-log and phase status update`

## Commit Discipline

Each commit:
- [ ] Atomic — one logical concern
- [ ] Passes gates — typecheck, lint, test, contracts:check
- [ ] Named by risk ID or concern — e.g., `test(api): A3 additive field tolerance`
- [ ] No secrets — `.env` local only, never committed
- [ ] Third-party-bisectable — each commit stands alone

**Format:**
```
<type>(<scope>): <subject>

type:    chore | docs | feat | fix | refactor | test
scope:   phase-N, domain, application, infrastructure, api, mobile, web, etc.
subject: <50 chars, imperative, no period
```

**Example:**
```
test(domain): A1 envelope version validation

- Test rejects contractVersion != "1.1"
- A2 tests for required top-level keys
- Both use Zod parsing, not manual validation
```

## Documentation Updates

Whenever code changes:

1. **In same commit:** Update `docs/` if specs change
2. **At phase end:** Update `docs/08-phases.md` + `docs/ai-log.md`
3. **New defect:** Create `docs/defects/DEF-00N.md` + link from failing test

## Common Tasks

### Add a new test for risk ID X

1. Create `X-<description>.spec.ts` in `tests/` or `__tests__/`
2. Name imports from `@domain/`, `@application/`, `@infrastructure/`
3. Import test helpers from `@tests/`
4. Reference risk X in test description and comment
5. Run `npm run typecheck && npm run lint && npm test`

### Update contract on OpenAPI change

1. Run `npm run contracts:sync`
2. Review `contracts/VERSION` diff
3. Commit: `chore: sync contracts (schema drift)`
4. If unexpected, investigate CMS change and document in `docs/defects/`

### Mark a test as known failure

1. Change `test(...)` to `test.failing(...)`
2. Add comment: `// DEFECT: DEF-00N`
3. Add entry to `docs/defects/known-failures.md`
4. Commit: `docs: DEF-00N known-failure policy`

### Publish docs locally

```bash
npm run docs:serve        # Renders docs/ → docs-site/, starts local server
# Open http://localhost:3000
```

## Contact & Questions

See `docs/QA_INDEX.md` for full documentation structure. For architecture questions, see `docs/05-architecture.md`. For risk strategy, see `docs/04-risk-model.md`.

---

**This guidance applies to Phase 1 and beyond. Update as phases progress.**
