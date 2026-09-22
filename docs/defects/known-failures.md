# Known Failures Policy

**Purpose:** Distinguish between **real defects** (documented in DEF-NNN.md) and **test framework limitations** (documented here).

## Policy

### ✅ What IS a Known Failure (Acceptable)

1. **Real product defects caught by tests:**
   - Test uses `test.failing(...)` (Jest) or `test.fail(...)` (Playwright)
   - Includes clear comment: `// DEFECT: DEF-NNN`
   - Links to `docs/defects/DEF-NNN.md` with evidence
   - Test verifies the defect repeatably (not flaky)
   - **Example:**
     ```typescript
     test.failing('platform enum not validated (DEFECT: DEF-001)', async () => {
       // This proves the bug; marked as failing to preserve visibility
       const response = await getBootstrap({ platform: 'invalid' as any });
       expect(response.ok).toBe(false); // EXPECTS the defect
     });
     ```

2. **Unimplemented features (by design for Phase scope):**
   - Marked with `@todo` or `@skip` in comment
   - Phase boundary documented (e.g., "Phase 3: RNTL tests")
   - **Example:**
     ```typescript
     test.skip('C1: Unknown blockType handling (Phase 3)', async () => {
       // Unimplemented; Phase 3 scope
     });
     ```

3. **Environmental limitations:**
   - Test infrastructure unavailable (e.g., iOS simulator on Windows)
   - Documented workaround (e.g., macOS strategy)
   - **Example:**
     ```typescript
     test.skip('iOS modal rendering (Windows host unsupported)', async () => {
       // Requires macOS; documented in e2e/maestro/README.md
     });
     ```

### ❌ What IS NOT a Known Failure (Not Acceptable)

- **Weakening a passing assertion to hide a failure**
  - ❌ `expect(result.platform).toEqual(anything)` (was specific, now permissive)
  - ✅ `expect(result.platform).toBe('android')` (explicit, testable)

- **Silently swallowing errors**
  - ❌ `try { test(); } catch (e) { /* ignore */ }`
  - ✅ `try { test(); } catch (e) { throw e; }` (or document in DEF-NNN)

- **Flaky timeouts**
  - ❌ Intermittent test failures blamed on "network"
  - ✅ Deterministic mocks + retries as last resort (document infrastructure risk I3)

- **Undocumented skip/todo**
  - ❌ `.skip()` with no comment or phase reference
  - ✅ `.skip('Reason: unimplemented in Phase N')` or `test.failing('Reason: DEFECT-NNN')`

## Current Known Failures

### Phase 2 (API & Contract Tests)

| Test File | Test Name | Status | Category | DEF-ID | Notes |
|-----------|-----------|--------|----------|--------|-------|
| (none yet) | — | — | — | — | All Phase 2 tests passing or skipped with explicit phase boundary |

### Phase 2+ (Future Phases)

| Test | Phase | Category | Notes |
|------|-------|----------|-------|
| C1: Unknown blockType | 3 | Unimplemented | RNTL dynamic rendering |
| D1–D3: Navigation | 3 | Unimplemented | Destination resolver |
| G1, G3: Accessibility | 3–5 | Unimplemented | RNTL + Playwright a11y |
| H2: Android back | 4 | Unimplemented | Maestro E2E |
| iOS strategies | 4–5 | Environmental | macOS host required |

## Test Exit Codes

- **Exit 0:** All tests passing OR all known failures correctly marked (`test.failing`, `test.skip`)
- **Exit 1:** Unexpected failure or weakened assertion (must be investigated)
- **Exit 2+:** Test framework/infrastructure error (e.g., missing dependency)

## Audit Trail

When a known failure is resolved:
1. Remove the test from this table
2. Update the test status marker (`.failing()` → regular test)
3. Add resolution note to DEF-NNN.md
4. Commit with message: `fix(test): resolve DEF-NNN — [brief description]`

---

**Generated during Phase 2 of the Senior QA Engineer Assessment.**
