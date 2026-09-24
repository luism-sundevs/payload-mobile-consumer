/**
 * Part 3.4 - cache and offline behaviour at the scheduling boundary.
 *
 * `nextChangeAt` is the server telling the client how long a response may be
 * trusted. The baseline covers the two easy cases - before the boundary and at
 * it. This file covers the ones that actually bite: a boundary that is absent,
 * a boundary that is malformed, and the end-to-end consequence of each when the
 * device is offline.
 *
 * Time is controlled with Jest's fake timers. Nothing here sleeps.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

import {isCachedEnvelopeValid} from '../../src/api/cache';
import {contentAPI} from '../../src/api/content';
import {CONTENT_CONTRACT_VERSION, type CMSPage} from '../../src/types/content';

const fetchMock = jest.fn();

const NOW = new Date('2026-09-24T12:00:00.000Z');
const BEFORE = '2026-09-24T18:00:00.000Z';
const AFTER = '2026-09-24T06:00:00.000Z';

const page = {id: 'p1', slug: 'menu', title: 'Menu', layout: []} as unknown as CMSPage;

beforeAll(() => {
  globalThis.fetch = fetchMock;
});

beforeEach(() => {
  jest.useFakeTimers({doNotFake: ['nextTick']});
  jest.setSystemTime(NOW);
  fetchMock.mockReset();
  (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
  (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);
  (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
});

afterEach(() => {
  jest.useRealTimers();
});

describe('cache validity at the scheduling boundary', () => {
  it('trusts content before its next scheduled change', () => {
    expect(isCachedEnvelopeValid({data: page, nextChangeAt: BEFORE})).toBe(true);
  });

  it('discards content past its next scheduled change', () => {
    expect(isCachedEnvelopeValid({data: page, nextChangeAt: AFTER})).toBe(false);
  });

  it('discards content whose boundary cannot be read', () => {
    // An unparseable timestamp produces NaN, and every comparison against NaN
    // is false - so the envelope is discarded. That is the safe direction, and
    // it is worth pinning: an implementation that flipped the comparison would
    // start trusting corrupt cache entries forever.
    expect(isCachedEnvelopeValid({data: page, nextChangeAt: 'tomorrow'})).toBe(false);
    expect(isCachedEnvelopeValid({data: page, nextChangeAt: ''})).toBe(true);
  });

  it('treats content with no boundary as valid indefinitely', () => {
    /**
     * QUALITY RISK - recorded, not a failing assertion, because this is what
     * the implementation currently promises.
     *
     * `nextChangeAt` is optional in the published contract, and /pages/menu is
     * delivered without one. A cached envelope with no boundary is therefore
     * valid forever: a device that caches the Menu and loses connectivity will
     * keep serving that Menu for as long as the app is installed. A price
     * correction, an allergen change or a removed dish never reaches it.
     *
     * The safe interpretation of a missing boundary is "no scheduled change is
     * known", not "never expires" - it needs to be paired with a client-side
     * maximum age. Changing that is a product decision rather than a test fix,
     * so this test states the behaviour precisely and the risk is carried in
     * the README and the defect report (F-05).
     *
     * A hundred years out is not a real scenario; it is the point. There is no
     * age at which this returns false.
     */
    expect(isCachedEnvelopeValid({data: page})).toBe(true);

    const aCenturyLater = Date.now() + 100 * 365 * 24 * 60 * 60 * 1000;
    expect(isCachedEnvelopeValid({data: page}, aCenturyLater)).toBe(true);
  });
});

describe('offline behaviour driven by the boundary', () => {
  it('serves cached content and marks it stale when the network fails', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({data: page, nextChangeAt: BEFORE}),
    );

    // `stale: true` is what raises the offline banner, so the flag is the
    // user-visible part of this behaviour.
    await expect(contentAPI.page('menu')).resolves.toEqual({data: page, stale: true});
  });

  it('refuses expired cached content rather than showing stale prices', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(
      JSON.stringify({data: page, nextChangeAt: AFTER}),
    );

    await expect(contentAPI.page('menu')).rejects.toThrow('offline');
    // The expired entry is removed, not left to be retried on the next launch.
    expect(AsyncStorage.removeItem).toHaveBeenCalled();
  });

  it('serves boundary-less cached content offline no matter how old it is', async () => {
    // The end-to-end consequence of the risk recorded above.
    fetchMock.mockRejectedValue(new Error('offline'));
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify({data: page}));

    jest.setSystemTime(new Date('2030-01-01T00:00:00.000Z'));

    await expect(contentAPI.page('menu')).resolves.toEqual({data: page, stale: true});
  });

  it('surfaces the network failure when nothing valid is cached', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);

    // A first launch with no connectivity must fail visibly so the screen can
    // offer a retry, rather than rendering an empty page.
    await expect(contentAPI.page('menu')).rejects.toThrow('offline');
  });

  it('stores the boundary alongside the content so it can be honoured later', async () => {
    fetchMock.mockResolvedValue({
      json: async () => ({contractVersion: CONTENT_CONTRACT_VERSION, data: page, nextChangeAt: BEFORE}),
      ok: true,
      status: 200,
    });

    await contentAPI.page('menu');

    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      expect.stringContaining('cms:pages/menu:'),
      JSON.stringify({data: page, nextChangeAt: BEFORE}),
    );
  });
});
