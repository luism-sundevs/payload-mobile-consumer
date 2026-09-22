# Fixtures & Mocking Strategy

**Purpose:** Document where fixtures live, when to mock vs hit live API, and how to add new test data.

## Fixture Locations

```
qa-automation/
├── tests/
│   └── fixtures/
│       ├── bootstrap.fixtures.ts       # Valid bootstrap envelopes (mocked)
│       ├── page.fixtures.ts            # Valid page responses (mocked)
│       ├── delivery-context.fixtures.ts # DeliveryContext variants
│       └── errors.fixtures.ts          # Error responses (404, 400, 500)
├── tests/api/
│   └── A1-A2-envelope-validation.spec.ts  # Unit tests (fixtures only, no HTTP)
│   └── B1-bootstrap-platform-targeting.spec.ts # Integration (live API or mocks)
└── src/
    └── __mocks__/
        └── http-client.mock.ts         # Mock PayloadHttpAdapter
```

## Mock vs Live Decision Table

| Test | Layer | Call | HTTP | Mock? | Reason |
|------|-------|------|------|-------|--------|
| A1–A3 | Unit | Zod parsing | No | ✅ Mock | Validate schema without network |
| B1–B3, E2, F1 | Integration | ContentApi | Yes | ⚠️ Conditional | Live CMS if available; mock if CI or offline |
| A4 divergence | Integration | detectDivergence | Yes | ⚠️ Conditional | **Live only** — find real divergence |

### Live API Preconditions
- CMS is deployed at `https://payload-cms-poc-seven.vercel.app`
- Network is accessible (no firewall/VPN)
- No mutation (all tests read-only)
- CMS data stable (no mid-test editorial changes)

### Mock Strategy
- **Never mock contracts**  — `openapi.snapshot.json` is always real
- **Mock HTTP responses** — for deterministic, fast testing
- **Mock fixtures follow schema exactly** — Zod validates mocks too
- **Clearly mark mock vs live** — test name or env var

## Fixture Examples

### Valid Bootstrap Envelope (Mocked)

```typescript
// tests/fixtures/bootstrap.fixtures.ts
export const validBootstrapAndroid = {
  contractVersion: '1.1',
  data: {
    alerts: [
      {
        id: 'alert-1',
        title: 'System Maintenance',
        message: 'Brief downtime expected',
        dismissible: true,
        priority: 1,
        revision: '2026-09-21T12:00:00Z',
        actions: [
          { label: 'Learn More', href: 'https://status.example.com' }
        ],
      },
    ],
    featureFlags: {
      newCheckout: false,
      betaFeatures: true,
    },
    navigation: {
      id: 'nav-1',
      name: 'Main',
      items: [
        {
          label: 'Home',
          destination: {
            key: 'home',
            path: '/',
            supportedPlatforms: ['ios', 'android'],
          },
        },
      ],
    },
    operationalControls: null,
    promotions: [],
  },
  nextChangeAt: '2026-09-22T12:00:00Z',
  metadata: {
    timestamp: '2026-09-21T12:00:00Z',
    platform: 'android',
    appVersion: '2.4.0',
    market: 'US',
    audience: 'public',
  },
};
```

### Error Response (Mocked)

```typescript
export const error400Bootstrap = {
  error: 'Bad Request',
  errors: [
    {
      message: 'Invalid platform value',
      name: 'ValidationError',
      path: 'platform',
    },
  ],
};
```

## When to Add Fixtures

### ✅ Add a Fixture When:
- Testing error paths (400, 404, 500)
- Testing edge cases (empty arrays, null fields, future dates)
- Need fast, deterministic test (no network latency)
- CI environment (no external network)

### ❌ Skip Fixture (Use Live) When:
- Testing real platform divergence (A4)
- Validation against actual CMS state
- Integration tests that must prove end-to-end

## Mock HTTP Client

```typescript
// src/__mocks__/http-client.mock.ts
export class MockHttpAdapter implements HttpClientPort {
  constructor(private responses: Map<string, unknown>) {}

  async get<T>(url: string): Promise<T> {
    const response = this.responses.get(url);
    if (!response) {
      throw new Error(`MockHttpAdapter: no response for ${url}`);
    }
    return response as T;
  }

  async post<T>(url: string, body: unknown): Promise<T> {
    // Mock POST logic
  }
}
```

## Test Setup Pattern

```typescript
describe('A1: contractVersion validation (mocked)', () => {
  let contentApi: ContentApi;
  let mockHttp: MockHttpAdapter;

  beforeAll(() => {
    mockHttp = new MockHttpAdapter(
      new Map([
        [
          'https://example.com/api/content/v1/bootstrap?...',
          validBootstrapAndroid,
        ],
      ])
    );
    contentApi = new ContentApi(mockHttp);
  });

  it('accepts valid bootstrap', async () => {
    const result = await contentApi.getBootstrap({...});
    expect(result.contractVersion).toBe('1.1');
  });
});

describe('A4: OpenAPI divergence (live)', () => {
  let contentApi: ContentApi;
  let liveHttp: PayloadHttpAdapter;

  beforeAll(() => {
    // Skip if CMS unavailable
    process.env.SKIP_LIVE = 'false'; // or CI detection
    liveHttp = new PayloadHttpAdapter(process.env.CMS_BASE_URL || 'https://...');
    contentApi = new ContentApi(liveHttp);
  });

  it('detects platform validation divergence', async () => {
    // Hit live API to find real divergence
    const divergences = await contentApi.detectDivergence();
    // ...
  });
});
```

## Fixture Maintenance

- **Sync with schema changes:** When `openapi.snapshot.json` updates, regenerate fixtures
- **Commit fixtures:** Fixtures are code; include in version control
- **Document variants:** Each fixture has a clear purpose (valid, boundary, error)
- **Parameterize:** Use factory functions for variants (platform=ios vs android)

---

**Generated during Phase 2 of the Senior QA Engineer Assessment.**
