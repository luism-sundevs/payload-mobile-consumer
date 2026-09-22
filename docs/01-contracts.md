# Contracts & Schema Generation

## Overview

The **contract is the API specification**, not the code. The source of truth is the OpenAPI schema published by Payload CMS. Zod schemas are generated from OpenAPI, never hand-edited.

### Key Principle

> **Single source of truth:** OpenAPI.json → Sync → Zod → Tests depend on Zod types.

## Sync Strategy

### Location: `scripts/sync-contracts.mjs`

This script runs in **both repos** identically (Option A):

1. **Fetch** `https://payload-cms-poc-seven.vercel.app/api/openapi.json`
2. **Normalize** (sort keys, remove noise, flatten nullable metadata)
3. **Write** `contracts/openapi.snapshot.json`
4. **Generate** Zod schemas into `contracts/generated/`
   - `bootstrap.schema.ts` — Envelope for `/bootstrap` response
   - `pages.schema.ts` — Envelope for `/pages` (list + individual)
5. **Hash** (SHA256 of normalized snapshot) → write to `contracts/VERSION`
6. **Exit** code 0 on success; non-zero on error

### Running the Sync

```bash
npm run contracts:sync          # Fetch, generate, commit changes
npm run contracts:check         # Verify no drift (fail if hash ≠ VERSION)
```

### Pre-Push Gate

Recommended (not required for solo candidate):

```bash
npm run contracts:check && git push
```

If drift detected, re-run `npm run contracts:sync` and commit the new `VERSION` + schemas.

## Envelope Structure (v1.1)

```json
{
  "contractVersion": "1.1",
  "payload": { /* ... */ },
  "metadata": {
    "timestamp": "2026-09-21T...",
    "platform": "ios" | "android",
    "appVersion": "2.4.0",
    "market": "US" | "MX",
    "audience": "public" | "premium"
  }
}
```

### Zod Definition (Phase 2+)

```typescript
export const EnvelopeV1_1 = z.object({
  contractVersion: z.literal("1.1"),
  payload: z.unknown(), // Refined per endpoint
  metadata: z.object({
    timestamp: z.string().datetime(),
    platform: z.enum(["ios", "android"]),
    appVersion: z.string().semver(),
    market: z.enum(["US", "MX"]),
    audience: z.enum(["public", "premium"]),
  }),
}).passthrough(); // Additive field tolerance (A3 defect hunting)
```

## Generated Files (Do Not Edit)

- `contracts/generated/bootstrap.schema.ts`
- `contracts/generated/pages.schema.ts`
- `contracts/openapi.snapshot.json`
- `contracts/VERSION`

**Marker:** Add `.gitattributes` entry (Phase 2):
```
contracts/generated/* merge=ours
contracts/openapi.snapshot.json merge=ours
contracts/VERSION merge=ours
```

This prevents manual edits and merge conflicts on generated files.

## Defect Hunting: OpenAPI ↔ Runtime Divergence (A4)

### Test Strategy

1. Extract every constraint from `openapi.json`:
   - Required fields, types, enums, patterns
   - Constraints on `platform`, `market`, `audience`, `appVersion`

2. Build case matrix:
   - Valid cases (within spec)
   - Boundary cases (min/max, empty arrays)
   - Off-enum cases (invalid values)
   - Missing required fields
   - Extra fields (additive tolerance)

3. Send requests to runtime API
4. Classify responses:
   - ✅ Expected (contract matches reality)
   - ⚠️ Undocumented (runtime accepts what spec forbids, or vice versa)
   - ❌ Defect (contract strict, runtime loose — real bug)

5. Mark with `test.failing`:
   ```typescript
   test.failing("A4: platform 'web' accepted but OpenAPI forbids", () => {
     // DEFECT: DEF-001
     // Runtime accepts platform='web' but schema only allows ios/android
   });
   ```

### Known Failures Policy

See `defects/known-failures.md` for visibility + traceability without weakening assertions.

---

**Generated during Phase 1 of the Senior QA Engineer Assessment.**
