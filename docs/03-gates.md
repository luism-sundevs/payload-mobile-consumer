# Quality Gates

## Definition

A **quality gate** is an automated check that must pass before code can be merged or pushed. Failing gates block progress; they do not warn.

## Pre-Push Gates (Recommended)

Run locally before `git push`:

```bash
npm run typecheck        # TypeScript strict compilation
npm run lint             # ESLint no violations
npm test                 # Jest tests pass (exit 0)
npm run contracts:check  # Contract drift detection
```

**All must exit 0.**

### Optional: Husky Hook

If team prefers automatic enforcement:

```bash
npm install -D husky
npx husky install
npx husky add .husky/pre-push "npm run typecheck && npm run lint && npm run test && npm run contracts:check"
```

For solo candidate (this assessment), **manual `npm run` before push is sufficient**.

## Gate Details

### 1. TypeCheck

```bash
npm run typecheck
```

**What:** `tsc --noEmit` validates TypeScript strict mode.

**Fails if:**
- Type errors in src/, __tests__, scripts
- Unused imports/variables
- `any` types
- Missing return types

**Fix:** Address type errors; cannot be suppressed.

### 2. Lint

```bash
npm run lint
```

**What:** ESLint enforces layer boundaries, naming, conventions.

**Fails if:**
- Domain imports from infrastructure
- Application imports driver libraries
- `no-console` violations (except warn/error)
- Cyclic dependencies
- Max warnings exceeded (0 allowed)

**Fix:** Address violations; `// eslint-disable-line` sparingly justified in comments.

### 3. Test

```bash
npm test
```

**What:** Jest runs __tests__/ and test/ (RNTL baseline + Phase 2+).

**Fails if:**
- Any test returns exit code ≠ 0
- Coverage thresholds not met (if configured)
- Snapshots differ (phase 2+; currently none)

**Fix:** Debug failing test; do not weaken assertions.

### 4. Contracts:Check

```bash
npm run contracts:check
```

**What:** Re-fetches `openapi.json`, compares SHA256 to `contracts/VERSION`.

**Fails if:**
- OpenAPI schema changed (contract drift)
- Network unreachable
- File I/O error

**Fix:** If drift is expected:
```bash
npm run contracts:sync    # Update schemas + VERSION
git add contracts/
git commit -m "chore: sync contracts (schema drift)"
```

If drift is unexpected, investigate the CMS change.

## Merge Gates (For Team Repos)

If hosted on GitHub/GitLab and team adopts CI:

- [ ] Pre-push gates passed locally
- [ ] PR branch up-to-date with main
- [ ] Code review approved
- [ ] All CI checks green (if any)
- [ ] No merge conflicts

For this assessment, **local gates are sufficient** (README is the contract).

## Definition of Done (per commit)

Before committing, verify:

- [ ] `npm run typecheck` → exit 0
- [ ] `npm run lint` → exit 0
- [ ] `npm test` → exit 0 (or expected failures are marked `test.failing`)
- [ ] No secrets in `.env` (use `.env.example` for templates)
- [ ] No transient files (reports/, docs-site/, node_modules/)
- [ ] Commit message follows `<type>(<scope>): <subject>`

## Known Failures Allowed

Test marked `test.failing()` / `test.fail()` **passes** the gate but remains visible:

```typescript
test.failing("A4: defect in contract handling", () => {
  // DEFECT: DEF-001
  expect(result).toBe(expected); // This failure is intentional
});
```

This allows defect visibility without weakening assertions. See `defects/known-failures.md` for policy.

## Exit Codes

| Command | Exit 0 (Pass) | Exit 1 (Fail) | Action |
|---------|---|---|---|
| `npm run typecheck` | No errors | Type error | Fix type error |
| `npm run lint` | No violations | Violation found | Fix linting issue |
| `npm test` | All pass (or `test.failing` expected) | Unexpected fail | Debug test |
| `npm run contracts:check` | No drift | Drift detected | Investigate/sync |

---

**Generated during Phase 1 of the Senior QA Engineer Assessment.**
