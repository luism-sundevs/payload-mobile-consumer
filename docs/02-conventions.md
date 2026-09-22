# Naming & Code Conventions

## File & Directory Structure

```
src/                          → React Native source code (existing)
contracts/
  ├── openapi.snapshot.json   → OpenAPI cache (generated, do not edit)
  ├── generated/              → Zod schemas (generated, do not edit)
  │   ├── bootstrap.schema.ts
  │   ├── pages.schema.ts
  │   └── ...
  └── VERSION                 → SHA256 hash of openapi.snapshot.json
scripts/
  ├── setup-env.ts            → Validate/create .env
  ├── setup-emulator.ts       → Android AVD bootstrap
  ├── sync-contracts.mjs      → Fetch OpenAPI → Zod generation
  └── check-contracts.ts      → Drift detection
__tests__/ & test/            → Existing RNTL tests
tests/                        → Phase 2+: component/integration tests (if split)
e2e/maestro/                  → Maestro flows (Phase 4)
docs/                         → This documentation set
```

## Layered Architecture

### Domain (`src/domain/` — no I/O, no side effects)

- Zod schemas, envelope types, invariants
- Pure functions for validation, transformation
- Cannot import: `fetch`, `axios`, `maestro`, `@playwright/test`, `fs`, drivers

**Files:**
- `envelope.ts` — EnvelopeV1_1 shape + parsing
- `bootstrap.ts` — Bootstrap structure + invariants
- `platform.ts` — Platform-specific enums, rules

### Application (`src/application/` — use-cases, orchestration)

- `ContentApi` facade — getBootstrap(), getPage(), getMedia()
- Validation pipelines — compose domain validators
- Query builders — ContentRequestBuilder for delivery context
- Cannot import: `@playwright/test`, `maestro`, concrete HTTP clients (only ports)

**Files:**
- `content-api.ts` — Main facade
- `validators.ts` — Validation strategies
- `builders.ts` — Request builders

### Infrastructure (`src/infrastructure/` — I/O, drivers, adapters)

- HTTP adapters (PayloadHttpAdapter)
- Driver adapters (MaestroRunner, PlaywrightRunner — Phase 4+)
- Reporters (JUnit, JSON, HTML)
- Setup scripts (env bootstrap, emulator)

**Files:**
- `http/payload-adapter.ts` — fetch-based HTTP client
- `drivers/maestro.ts` — Maestro orchestration (Phase 4)
- `drivers/playwright.ts` — Playwright wrapper (Phase 5)
- `reporters/junit.ts` — JUnit XML generation

## Test File Naming

**By risk ID:**

```
A1-envelope-version.spec.ts          → Risk A1
A3-additive-fields.spec.ts           → Risk A3
C1-unknown-block-type.test.tsx        → Risk C1
D1-cms-link-resolution.test.ts        → Risk D1
F1-next-change-at-expiry.test.ts      → Risk F1
G1-accessible-names.test.tsx          → Risk G1
```

Each file tests **one behavioral concern**, named after a risk ID from `04-risk-model.md`.

## TypeScript Conventions

### Strict Mode

```json
{
  "strict": true,
  "noUncheckedIndexedAccess": true,
  "exactOptionalPropertyTypes": true,
  "noImplicitReturns": true
}
```

All code must satisfy these rules.

### Naming

| Type | Convention | Example |
|------|-----------|---------|
| Interface/Type | `PascalCase` | `BootstrapPayload`, `ContentApiPort` |
| Enum | `PascalCase` | `Platform`, `Audience` |
| Function | `camelCase` | `getBootstrap`, `validateEnvelope` |
| Class | `PascalCase` | `PayloadHttpAdapter`, `MaestroRunner` |
| Constant | `SCREAMING_SNAKE_CASE` | `API_BASE_URL`, `MAX_RETRIES` |
| Variable | `camelCase` | `isValid`, `contentResult` |
| Private property | `#privateField` | `#cache`, `#apiClient` |

### Imports

```typescript
// ✅ Absolute (via tsconfig paths)
import { EnvelopeV1_1 } from "@domain/envelope";
import { ContentApi } from "@application/content-api";
import { PayloadAdapter } from "@infrastructure/http/payload-adapter";

// ❌ Relative (unless sibling)
import { foo } from "../../../domain/foo"; // NO

// ❌ Cross-layer violations (ESLint enforces)
// domain cannot import from application or infrastructure
// application cannot import from drivers
```

## Error Handling

### Never ignore errors:

```typescript
// ❌ Avoid
const result = await fetchBootstrap().catch(() => null);

// ✅ Prefer
try {
  const result = await fetchBootstrap();
} catch (err) {
  logger.error("Bootstrap fetch failed", { error: err });
  throw new BootstrapFetchError(...);
}
```

### Custom errors (typed):

```typescript
export class BootstrapFetchError extends Error {
  constructor(platform: Platform, cause: unknown) {
    super(`Failed to fetch bootstrap for ${platform}`);
    this.cause = cause;
  }
}
```

## Async & Timers

### No fixed sleeps:

```typescript
// ❌ Banned
await new Promise(r => setTimeout(r, 1000));

// ✅ Use jest.useFakeTimers() in tests
jest.useFakeTimers();
jest.runAllTimers();
```

### Semantic waits (Maestro, Phase 4):

```typescript
maestro.tap({ accessibilityID: "menu-button" });
maestro.waitUntil({
  condition: { type: "systemAlert" },
  timeout: 5000
});
```

---

**Generated during Phase 1 of the Senior QA Engineer Assessment.**
