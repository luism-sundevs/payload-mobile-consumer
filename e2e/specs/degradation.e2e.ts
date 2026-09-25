/**
 * Part 4.3 - failure and degradation, automated at the most reliable layer.
 *
 * Every scenario here is produced by the local stub CMS rather than by waiting
 * for the real one to misbehave. That is the whole point: a failure journey is
 * only worth having if it fails the same way every run, and the shared CMS is
 * read-only by instruction and healthy by design.
 *
 * The one exception is the offline journey, which uses the emulator's own
 * connectivity control - because "the device has no network" is a different
 * state from "the server answered with an error", and the application handles
 * them through different paths.
 *
 * Each scenario asserts two things: that the application failed safely, and
 * that it offered a way out. A screen that fails safely and strands the user is
 * still a broken screen.
 */

import {screens, states} from '../support/selectors';
import {
  clearAppData,
  expectVisible,
  relaunchApp,
  setConnectivity,
  waitForScreenSettled,
} from '../support/app';
import {stubCMS} from '../wdio.android.conf';

const usingStub = (process.env.E2E_PROFILE ?? 'live') === 'stub';

describe('failure and degradation', () => {
  before(function () {
    if (!usingStub) {
      console.log('[e2e] degradation journeys require the stub profile: run npm run e2e:android:stub');
      this.skip();
    }
  });

  afterEach(async () => {
    // Connectivity is device state, not test state, so it is restored whatever
    // happened - otherwise one failed journey poisons every journey after it.
    await setConnectivity(true).catch(() => undefined);
    await stubCMS.reset();
  });

  it('fails visibly and offers a retry when content is unavailable', async () => {
    await clearAppData();
    await stubCMS.setMode({kind: 'unavailable', status: 503});
    await relaunchApp();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'));
    expect(outcome).toBe('error');

    // Failing safely means saying so. A blank screen would technically not
    // crash and would still be a broken application.
    await expectVisible(states.error(), 'Content was unavailable and the application showed no error state');
    await expectVisible(states.retry(), 'The error state offers no way to recover');
  });

  it('recovers through the retry control once content returns', async () => {
    await clearAppData();
    await stubCMS.setMode({kind: 'unavailable', status: 503});
    await relaunchApp();
    await expectVisible(states.retry(), 'No retry control was presented');

    await stubCMS.setMode({kind: 'healthy'});
    await (await $(states.retry())).click();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'));
    expect(outcome).toBe('content');
  });

  it('refuses a contract version it cannot parse rather than rendering it', async () => {
    /**
     * The client hard-rejects any envelope whose contractVersion it does not
     * recognise. That is the correct behaviour - parsing an unknown contract
     * would put unpredictable content on screen - but it means a server-side
     * bump takes every installed client down at once, so it is worth proving
     * that the failure is at least a *clean* one with a route out.
     */
    await clearAppData();
    await stubCMS.setMode({kind: 'incompatibleContract', contractVersion: '2.0'});
    await relaunchApp();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'));
    expect(outcome).toBe('error');
    await expectVisible(states.retry(), 'An unsupported contract left the user with no way forward');
  });

  it('serves cached content with an offline banner when the device loses network', async () => {
    // First a healthy launch, so there is something in the cache to fall back
    // to. Without this step the journey would be testing the cold-start failure
    // above a second time.
    await clearAppData();
    await stubCMS.setMode({kind: 'healthy'});
    await relaunchApp();
    expect(await waitForScreenSettled(screens.cmsPage('home'))).toBe('content');

    await setConnectivity(false);
    await relaunchApp();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'));
    expect(outcome).toBe('content');

    // The banner is the honest part: the user is looking at content that may
    // be out of date and has a right to know.
    await expectVisible(
      states.offlineBanner(),
      'Cached content was served offline without telling the user it might be stale',
    );
  });

  it('fails cleanly when launched offline with nothing cached', async () => {
    // The worst realistic first-run: a new install on a plane.
    await clearAppData();
    await setConnectivity(false);
    await relaunchApp();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'));
    expect(outcome).toBe('error');
    await expectVisible(states.retry(), 'A first offline launch left the user with no way to retry');

    // And it must recover once the network returns, without a reinstall.
    await setConnectivity(true);
    await (await $(states.retry())).click();
    expect(await waitForScreenSettled(screens.cmsPage('home'))).toBe('content');
  });

  it('does not hang indefinitely when the server stops responding', async () => {
    /**
     * The client aborts a content request after CMS_REQUEST_TIMEOUT_MS (10 s by
     * default) and converts it into an error the screen can show. A delay past
     * that boundary must produce the timeout path, not a spinner that never
     * ends - which is the failure mode users describe as "the app is frozen".
     */
    await clearAppData();
    await stubCMS.setMode({kind: 'slow', delayMs: 25_000});
    await relaunchApp();

    const outcome = await waitForScreenSettled(screens.cmsPage('home'), 40_000);
    expect(outcome).toBe('error');
    await expectVisible(states.retry(), 'A timed-out request left the user with no way to recover');
  });
});
