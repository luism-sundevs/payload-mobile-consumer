# Architecture

## Hexagonal (Ports & Adapters) Pattern

All repos follow hexagonal architecture to isolate business logic from infrastructure details.

```
┌─────────────────────────────────────────────┐
│            Tests / Use Cases                │
├─────────────────────────────────────────────┤
│          Application Layer                   │
│  - ContentApi facade                         │
│  - Validation pipeline                       │
│  - Query builders                            │
├─────────────────────────────────────────────┤
│            Ports (Interfaces)                │
│  - HttpClientPort                            │
│  - SchemaValidatorPort                       │
│  - MobileDriverPort (Maestro, Phase 4)       │
├─────────────────────────────────────────────┤
│           Infrastructure Layer               │
│  - PayloadHttpAdapter                        │
│  - Zod validators (generated)                │
│  - MaestroRunner, PlaywrightRunner (P4/P5)  │
│  - Reporters                                 │
└─────────────────────────────────────────────┘
```

### Three Layers

#### 1. Domain (`src/domain/`)

**Purpose:** Pure business logic, types, validation rules. No side effects.

**What lives here:**
- Zod schemas (`envelope.ts`, generated schemas)
- Type definitions
- Business invariants
- Parsing utilities

**What cannot live here:**
- HTTP calls, file I/O
- External libraries (axios, playwright, maestro)
- Drivers or adapters

**Why:** Domain is testable in isolation and reusable anywhere (mobile, web, API).

**Example:**
```typescript
// ✅ Good
export const Platform = z.enum(['ios', 'android']);
export const parseEnvelope = (data: unknown) => EnvelopeV1_1.parse(data);

// ❌ Bad
const client = new HttpClient(); // NO — this is infrastructure
const envelope = await fetch('/api/bootstrap'); // NO — I/O is infrastructure
```

#### 2. Application (`src/application/`)

**Purpose:** Orchestrate domain rules and infrastructure dependencies.

**What lives here:**
- Facades (e.g., `ContentApi`)
- Use-cases (e.g., `validateBootstrap`, `detectDivergence`)
- Validation pipelines
- Query builders
- Error handling

**What cannot live here:**
- Concrete HTTP implementations
- Test drivers (Playwright, Maestro)
- Direct file I/O

**Why:** Application depends on **ports** (interfaces), not concrete adapters. Tests can mock ports.

**Example:**
```typescript
// ✅ Good
export class ContentApi {
  constructor(private http: HttpClientPort) {}
  
  async getBootstrap(context: DeliveryContext) {
    const data = await this.http.get('/bootstrap');
    return parseEnvelope(data);
  }
}

// ❌ Bad
const http = new PayloadHttpAdapter(); // NO — should inject via constructor
```

#### 3. Infrastructure (`src/infrastructure/`)

**Purpose:** I/O, adapters, drivers, reporters. Messy details go here.

**What lives here:**
- HTTP adapters (`PayloadHttpAdapter`)
- Test drivers (`MaestroRunner`, `PlaywrightRunner`)
- Reporters (`JunitReporter`, `JsonReporter`)
- Setup scripts

**What should NOT live here:**
- Business logic
- Validation rules

**Why:** Infrastructure is volatile; isolating it protects domain/application from change.

**Example:**
```typescript
// ✅ Good
export class PayloadHttpAdapter implements HttpClientPort {
  async get<T>(url: string) {
    const response = await fetch(url);
    if (!response.ok) throw new HttpError(...);
    return response.json();
  }
}

// ✅ Good
export class MaestroRunner implements MobileDriverPort {
  async tap(selector: string) {
    await maestro.tap({ accessibilityID: selector });
  }
}
```

## SOLID Principles

### S — Single Responsibility

One test file = one risk. One helper = one capability.

```
__tests__/domain/A1-A2-envelope-validation.spec.ts  → A1, A2 validation
__tests__/domain/A3-additive-fields.spec.ts         → A3 forward compat
tests/api/B1-platform-delivery.spec.ts              → B1 platform targeting
```

### O — Open/Closed

New block types, new risks, new platforms extend via **new files**, not edits.

```typescript
// Phase 2+: Add new risk test
// ✅ Create __tests__/domain/E2-media-urls.spec.ts (new file)
// ❌ Don't edit A3-additive-fields.spec.ts (closed)
```

### L — Liskov Substitution

Any `HttpClientPort` implementation is swappable.

```typescript
// Tests inject mock
const mockHttp: HttpClientPort = {
  get: async () => ({ ...mockData }),
};
const api = new ContentApi(mockHttp);

// Production injects real
const realHttp = new PayloadHttpAdapter(baseUrl);
const api = new ContentApi(realHttp);
```

### I — Interface Segregation

Narrow ports: `HttpClientPort`, `MobileDriverPort`, `SchemaValidatorPort` — no god object.

```typescript
// ✅ Focused
interface HttpClientPort { get<T>(...): Promise<T>; }
interface MobileDriverPort { tap(selector: string): Promise<void>; }

// ❌ God object
interface AllTheThings {
  fetch(...); screenshot(...); query(...); execute(...); /* 50 more */
}
```

### D — Dependency Inversion

Tests and application depend on **ports** (abstractions), never on concrete adapters.

```typescript
// ✅ Application depends on port
constructor(private http: HttpClientPort) {}

// ❌ Application depends on concrete implementation
constructor(private http: PayloadHttpAdapter) {}
```

## Design Patterns (With Justification)

| Pattern | Usage | Justification |
|---------|-------|---------------|
| **Builder** | `ContentRequestBuilder` | Complex delivery context queries; fluent API. |
| **Factory** | `TestContextFactory.forPlatform()` | Platform-specific setup; isolated concerns. |
| **Strategy** | `ValidationStrategy`, `MobileE2EStrategy` | Pluggable algorithms; testable. |
| **Adapter** | `PayloadHttpAdapter`, `PlaywrightAdapter` | Isolate external dependencies; swap implementations. |
| **Facade** | `ContentApi` | Simplify complex subsystem (domain + infrastructure). |
| **Chain of Responsibility** | Validation pipeline | Composable validators; add/remove stages without mutation. |
| **Registry** | `BlockTypeRegistry` | Dynamic block handling; unknown blocks → safe fallback. |

**Justify-or-drop rule:** Each pattern must have a one-sentence reason in README. If not useful, remove.

## Layer Enforcement via ESLint

`eslint.config.ts` blocks illegal imports:

```typescript
// ❌ Domain cannot import infrastructure
import { PayloadHttpAdapter } from '@infrastructure/...'; // ERROR

// ❌ Application cannot import drivers
import { PlaywrightRunner } from '@infrastructure/drivers/...'; // ERROR

// ✅ Domain can use Zod
import { z } from 'zod'; // OK

// ✅ Application depends on ports
import { HttpClientPort } from '@infrastructure/ports/...'; // OK
```

## Trade-offs

| Decision | Pro | Con | Why Accepted |
|----------|-----|-----|---|
| Strict TypeScript (`exactOptionalPropertyTypes`) | Catches bugs early | Verbose | Safety > speed |
| `.passthrough()` on envelope | Forward compatible | May hide schema drift | A3 requirement (forward compat) |
| No axios, only fetch | No external deps | Slightly verbose | Alignment w/ Node 22+ |
| Zod for validation | Type-safe, composable | Setup overhead | Risk A3 additive tolerance |

## Testability

Every layer is independently testable:

```typescript
// Test domain in isolation
test('A1: envelope rejects bad version', () => {
  const result = EnvelopeV1_1.safeParse(invalid);
  expect(result.success).toBe(false);
});

// Test application with mocked infrastructure
test('ContentApi merges validation + fetch', () => {
  const mockHttp = { get: () => ({ ...mockEnvelope }) };
  const api = new ContentApi(mockHttp);
  const result = await api.getBootstrap(context);
  expect(result.metadata.platform).toBe('android');
});

// Test infrastructure independently
test('PayloadHttpAdapter throws on 404', () => {
  // Mock fetch to return 404
  expect(() => adapter.get('/missing')).toThrow(HttpError);
});
```

---

**Generated during Phase 1 of the Senior QA Engineer Assessment.**
