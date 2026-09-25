/**
 * A controllable stand-in for the public CMS, used by the degradation journeys.
 *
 * Why this exists rather than driving the real CMS:
 *
 *   - The shared CMS is read-only by instruction, so there is no way to make it
 *     return a 500, a slow response, or an unsupported contract version.
 *   - Its editorial content changes without notice. A journey that asserts on
 *     whatever is published today is a journey that fails next Tuesday for a
 *     reason unrelated to the application.
 *   - Failure journeys have to be deterministic. "Turn off the wifi and hope"
 *     is not a test.
 *
 * Fixtures are recorded from the live CMS (see `fixtures.ts`), so the happy
 * path still exercises the real contract shape. Only the *behaviour* is
 * controlled here, never the shape.
 *
 * Built on the Node http module rather than a framework: it serves a handful
 * of routes and adding a web framework to a mobile repository for that would
 * be a poor trade.
 *
 * The server and the spec file that drives it run in different OS processes.
 * `@wdio/local-runner` (WebdriverIO's default runner) executes each spec file
 * in its own worker process, separate from the one that evaluates
 * `wdio.android.conf.ts`'s `onPrepare` hook - confirmed directly by logging
 * `process.pid` from both and finding two different numbers. A spec file that
 * imported the `StubCMS` instance and called `setMode()` on it was therefore
 * mutating an unrelated in-memory copy: same class, different process,
 * nothing in common with the object whose `handle()` method was actually
 * answering the device's HTTP requests. Every "healthy" response the app
 * received during degradation and operational-state journeys was correct by
 * coincidence, not by the mode the test thought it had set.
 *
 * The fix is `/__control/*`: the only channel that genuinely crosses a
 * process boundary on the same machine is the one already crossing the much
 * larger boundary to the device - HTTP. `StubControlClient` in this same file
 * is a stateless wrapper around it, safe to construct fresh in any process.
 */

import {createServer, type IncomingMessage, type Server, type ServerResponse} from 'node:http';

import {bootstrapFixture, homeFixture, legalFixture, menuFixture} from './fixtures';

export type StubMode =
  /** Serves the recorded fixtures unchanged. */
  | {kind: 'healthy'}
  /** Every content request fails, to exercise the offline and retry paths. */
  | {kind: 'unavailable'; status?: number}
  /** Responses are delayed past the client's 10 s timeout. */
  | {kind: 'slow'; delayMs: number}
  /** A contract version this build of the application refuses to parse. */
  | {kind: 'incompatibleContract'; contractVersion: string}
  /** Bootstrap reports maintenance, which the operational gate must honour. */
  | {kind: 'maintenance'; message: string}
  /** Bootstrap requires an update newer than the installed version. */
  | {kind: 'requiredUpdate'; minimumVersion: string};

const CONTRACT_VERSION = '1.1';

export class StubCMS {
  private server: Server | null = null;
  private mode: StubMode = {kind: 'healthy'};

  /** Requests received, so a journey can assert what the app actually asked for. */
  readonly requests: Array<{path: string; query: URLSearchParams}> = [];

  constructor(private readonly port = 8787) {}

  async start(): Promise<void> {
    this.server = createServer((request, response) => {
      // The handler owns its own error reporting; a rejection here would
      // otherwise take the whole runner down mid-journey.
      this.handle(request, response).catch(error => {
        console.error('[stub-cms] request handling failed', error);
        response.destroy();
      });
    });
    await new Promise<void>((resolve, reject) => {
      this.server?.once('error', reject);
      this.server?.listen(this.port, '0.0.0.0', resolve);
    });
  }

  async stop(): Promise<void> {
    if (!this.server) return;
    await new Promise<void>(resolve => this.server?.close(() => resolve()));
    this.server = null;
  }

  /** Switches behaviour between journeys without restarting the server. */
  setMode(mode: StubMode): void {
    this.mode = mode;
  }

  reset(): void {
    this.mode = {kind: 'healthy'};
    this.requests.length = 0;
  }

  /**
   * The address the Android emulator reaches this server on. 10.0.2.2 is the
   * emulator's alias for the host loopback; a physical device needs the host's
   * LAN address instead, which is why this is a function rather than a
   * constant.
   */
  static urlForEmulator(port = 8787): string {
    return `http://10.0.2.2:${port}`;
  }

  private async handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    const url = new URL(request.url ?? '/', `http://localhost:${this.port}`);

    if (url.pathname === '/__control/mode' && request.method === 'POST') {
      const body = await readJsonBody<{mode: StubMode}>(request);
      this.setMode(body.mode);
      return this.send(response, 204, undefined);
    }
    if (url.pathname === '/__control/reset' && request.method === 'POST') {
      this.reset();
      return this.send(response, 204, undefined);
    }

    this.requests.push({path: url.pathname, query: url.searchParams});

    if (this.mode.kind === 'slow') {
      await new Promise(resolve => setTimeout(resolve, this.mode.kind === 'slow' ? this.mode.delayMs : 0));
    }

    if (this.mode.kind === 'unavailable') {
      return this.send(response, this.mode.status ?? 503, {
        contractVersion: CONTRACT_VERSION,
        error: 'Content is temporarily unavailable.',
      });
    }

    const body = this.bodyFor(url.pathname);
    if (!body) {
      return this.send(response, 404, {contractVersion: CONTRACT_VERSION, error: 'Page not found.'});
    }

    const contractVersion =
      this.mode.kind === 'incompatibleContract' ? this.mode.contractVersion : CONTRACT_VERSION;

    return this.send(response, 200, {
      contractVersion,
      data: body,
      resolvedContext: {
        platform: url.searchParams.get('platform') ?? 'android',
        market: url.searchParams.get('market') ?? 'MX',
        appVersion: url.searchParams.get('appVersion') ?? '2.4.0',
        authenticationState: 'guest',
        now: new Date().toISOString(),
      },
    });
  }

  private bodyFor(pathname: string): unknown {
    if (pathname.endsWith('/bootstrap')) return this.bootstrapBody();
    if (pathname.endsWith('/pages/home')) return homeFixture;
    if (pathname.endsWith('/pages/menu')) return menuFixture;
    if (pathname.includes('/legal/')) return legalFixture;
    return null;
  }

  private bootstrapBody(): unknown {
    if (this.mode.kind === 'maintenance') {
      return {
        ...bootstrapFixture,
        operationalControls: {
          ...bootstrapFixture.operationalControls,
          mode: 'maintenance',
          bannerMessage: this.mode.message,
          maintenanceMessage: this.mode.message,
        },
      };
    }

    if (this.mode.kind === 'requiredUpdate') {
      return {
        ...bootstrapFixture,
        operationalControls: {
          ...bootstrapFixture.operationalControls,
          mode: 'normal',
          appUpdate: {
            policy: 'required',
            minimumVersion: this.mode.minimumVersion,
            recommendedVersion: this.mode.minimumVersion,
            message: 'Update Casa Maiz to continue.',
            androidStoreUrl: 'https://play.google.com/store/apps/details?id=com.mobilerestaurant',
            iosStoreUrl: 'https://apps.apple.com/app/id000000000',
          },
        },
      };
    }

    return bootstrapFixture;
  }

  private send(response: ServerResponse, status: number, body: unknown): void {
    if (body === undefined) {
      response.writeHead(status, {'Cache-Control': 'no-store'});
      response.end();
      return;
    }
    const payload = JSON.stringify(body);
    response.writeHead(status, {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload),
      'Cache-Control': 'no-store',
    });
    response.end(payload);
  }
}

const readJsonBody = async <T>(request: IncomingMessage): Promise<T> => {
  const chunks: Buffer[] = [];
  for await (const chunk of request) {
    chunks.push(chunk as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf-8')) as T;
};

/**
 * A stateless client for the `/__control/*` endpoints, safe to construct in
 * any process - see the module-level comment for why that safety is the
 * entire point of this class existing.
 */
export class StubControlClient {
  constructor(private readonly baseUrl: string) {}

  async setMode(mode: StubMode): Promise<void> {
    await this.post('/__control/mode', {mode});
  }

  async reset(): Promise<void> {
    await this.post('/__control/reset');
  }

  private async post(path: string, body?: unknown): Promise<void> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      method: 'POST',
      headers: body ? {'Content-Type': 'application/json'} : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      throw new Error(`Stub CMS control request to ${path} failed: ${response.status}`);
    }
  }
}
