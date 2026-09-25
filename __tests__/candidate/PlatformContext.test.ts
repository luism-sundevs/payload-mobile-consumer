/**
 * Part 3.5 - platform behaviour.
 *
 * `Platform.OS` is read in exactly one place in this application:
 * `query()` in src/api/content.ts, which builds the delivery context sent with
 * every content request. That single value decides which blocks the CMS
 * returns, because delivery is filtered server-side by channel.
 *
 * So the platform boundary is mocked there and only there. Duplicating the
 * whole suite per platform would double the maintenance cost to re-prove
 * behaviour that does not branch, and would still not cover the one line that
 * does.
 *
 * The baseline suite has no Platform.OS coverage at all.
 */

import {Platform} from 'react-native';

import {contentAPI} from '../../src/api/content';
import {CONTENT_CONTRACT_VERSION, type Bootstrap} from '../../src/types/content';

const fetchMock = jest.fn();

const bootstrap: Bootstrap = {featureFlags: {}, promotions: []};

/**
 * Replaces Platform.OS for the duration of one test and restores it after.
 * `Platform` is a frozen-ish module object, so the property is redefined rather
 * than assigned, and the original descriptor is put back to keep tests
 * independent of each other's ordering.
 */
const withPlatform = async (os: 'ios' | 'android', body: () => Promise<void>) => {
  const original = Object.getOwnPropertyDescriptor(Platform, 'OS');
  Object.defineProperty(Platform, 'OS', {value: os, configurable: true, writable: true});
  try {
    await body();
  } finally {
    if (original) {
      Object.defineProperty(Platform, 'OS', original);
    }
  }
};

const requestedURL = () => String(fetchMock.mock.calls[0]?.[0] ?? '');
const requestedContext = () => new URL(requestedURL()).searchParams;

beforeAll(() => {
  globalThis.fetch = fetchMock;
});

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue({
    json: async () => ({contractVersion: CONTENT_CONTRACT_VERSION, data: bootstrap}),
    ok: true,
    status: 200,
  });
});

describe('delivery context derived from the platform', () => {
  it('requests iOS content when running on iOS', async () => {
    await withPlatform('ios', async () => {
      await contentAPI.bootstrap();

      expect(requestedContext().get('platform')).toBe('ios');
    });
  });

  it('requests Android content when running on Android', async () => {
    await withPlatform('android', async () => {
      await contentAPI.bootstrap();

      expect(requestedContext().get('platform')).toBe('android');
    });
  });

  it('never requests the web channel from a mobile client', async () => {
    /**
     * This is the client half of the highest-severity API finding.
     *
     * The CMS resolves a caller with no platform - or with platform=web - to
     * the *web* layout, which contains blocks this application's registry does
     * not render and omits ones it does. The server accepts that silently with
     * a 200, so nothing downstream would catch it. The only place it can be
     * caught cheaply is here, where the value is chosen.
     */
    for (const os of ['ios', 'android'] as const) {
      fetchMock.mockClear();
      await withPlatform(os, async () => {
        await contentAPI.bootstrap();

        const platform = requestedContext().get('platform');
        expect(platform).not.toBe('web');
        expect(['ios', 'android']).toContain(platform);
      });
    }
  });

  it('sends a complete delivery context, because the server does not require one', async () => {
    // Every parameter is declared required by the published contract, but the
    // runtime returns 200 when they are missing. A client that drops one gets
    // different content instead of an error, so completeness is asserted here
    // rather than assumed.
    await withPlatform('ios', async () => {
      await contentAPI.bootstrap();

      const context = requestedContext();
      expect(context.get('platform')).toBe('ios');
      expect(context.get('market')).toBe('MX');
      expect(context.get('audience')).toBe('guest');
      // Supplied by react-native-device-info, stubbed to 2.4.0 in test/setup.js.
      expect(context.get('appVersion')).toBe('2.4.0');
    });
  });

  it('uses the same delivery context for pages and legal content', async () => {
    // A context that is correct for bootstrap but wrong for pages would give a
    // user a mobile shell around web content.
    await withPlatform('android', async () => {
      await contentAPI.page('menu');
      expect(requestedContext().get('platform')).toBe('android');

      fetchMock.mockClear();
      await contentAPI.legal('privacy_policy');
      expect(requestedContext().get('platform')).toBe('android');
    });
  });

  it('separates cached content per platform so a rebuild cannot cross channels', async () => {
    // The cache key embeds the whole delivery context. If it did not, content
    // cached on one channel could be served on another after a change of
    // context - offline, with no way for the user to tell.
    const AsyncStorage = require('@react-native-async-storage/async-storage');
    const keys: string[] = [];
    (AsyncStorage.setItem as jest.Mock).mockImplementation(async (key: string) => {
      keys.push(key);
    });

    await withPlatform('ios', async () => {
      await contentAPI.page('home');
    });
    await withPlatform('android', async () => {
      await contentAPI.page('home');
    });

    expect(keys).toHaveLength(2);
    expect(keys[0]).not.toBe(keys[1]);
    expect(keys[0]).toContain('platform=ios');
    expect(keys[1]).toContain('platform=android');
  });
});
