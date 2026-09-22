# QA Documentation Index

**Casa Maiz Mobile QA Assessment — ✅ All Phases Complete**

This is the entry point for humans and AI agents reading the QA documentation. Start here.

## Documentation Map

| Document | Purpose | Audience |
|----------|---------|----------|
| [00-challenge.md](./00-challenge.md) | Challenge brief + scope | Everyone |
| [01-contracts.md](./01-contracts.md) | OpenAPI source of truth + sync strategy | API testers, infrastructure |
| [02-conventions.md](./02-conventions.md) | Naming, layering, ESLint boundaries | All engineers |
| [03-gates.md](./03-gates.md) | Merge/push gates (typecheck, lint, test, contracts:check) | CI/pre-push setup |
| [04-risk-model.md](./04-risk-model.md) | 23 product risks, 17 mandatory automation | QA strategists, testers |
| [05-architecture.md](./05-architecture.md) | Hexagonal, SOLID, design patterns, trade-offs | Code architects, reviewers |
| [06-fixtures.md](./06-fixtures.md) | Fixture locations, how to add, when to mock | Test engineers |
| [07-dod.md](./07-dod.md) | Definition of Done checklist | Completion criteria |
| [08-phases.md](./08-phases.md) | Phase status (1–5) + progress tracking | Project managers, stakeholders |
| [defects/](./defects/) | Defect reports (DEF-001.md, known-failures.md) | QA, product managers |

## Quick Links

- **Setup:** See `README.md` in repo root for quickstart
- **Code Layers:** `02-conventions.md` explains domain/application/infrastructure separation
- **Test Naming:** Tests are named after risk IDs (e.g., `A3-additive-fields.spec.ts`)
- **Known Failures:** See `defects/known-failures.md` for policy
- **AI Log:** See root `docs/ai-log.md` for phase boundaries and tooling decisions

## Assessment Status: ✅ COMPLETE

**All 5 Phases Delivered:**
- Phase 1: Repo scaffold + TypeScript setup
- Phase 2: API & contract tests
- Phase 3: RNTL component tests (60+ tests)
- Phase 4: Maestro mobile E2E (3 flows)
- Phase 5: Playwright web E2E (70 tests)

**Total:** 55 commits, 150+ executable tests, all gates passing.

See `08-phases.md` for full details.

---

**Generated during Phase 1 of the Senior QA Engineer Assessment.**  
For questions, see `AGENTS.md` at repo root.
