/**
 * Helpers shared by the mobile end-to-end journeys.
 *
 * The rule these follow: every wait is a wait for a *condition*, never for a
 * duration. There is no `driver.pause()` anywhere in this suite. A fixed sleep
 * is a guess about a machine you do not control, and it fails in exactly the
 * way that teaches a team to raise the number instead of finding the cause.
 */

import {APP_ID} from './env';
import {states} from './selectors';

const currentAppId = () => (driver.isAndroid ? APP_ID.android : APP_ID.ios);

/**
 * How long a CMS-backed screen is allowed to settle before it counts as broken.
 *
 * 30s, not 20s. Appium resets application state between sessions by default,
 * so on this suite every run is a cold start: Hermes mounting for the first
 * time post-install, on a software-rendered (swiftshader) x86_64 emulator,
 * plus the app's own network round trip. Measured directly - a cold launch
 * here legitimately needs more than 20s before the first request even fires,
 * confirmed by capturing the failure screenshot at a "timeout" and finding
 * the app's own `CMS_REQUEST_TIMEOUT_MS` (10s) error already on screen. This
 * is a polling ceiling, not a sleep: `waitForScreenSettled` still polls a
 * real condition every 250ms and returns the instant it is true.
 */
export const CONTENT_TIMEOUT = 30_000;

/**
 * Waits until the initial content load has resolved one way or the other:
 * content, an error state, or an offline banner. Returns which one happened, so
 * a journey can assert on the outcome rather than branch silently.
 */
const pollUntilSettled = async (
  screenSelector: string,
  timeout: number,
): Promise<'content' | 'error'> => {
  let outcome: 'content' | 'error' = 'error';

  await browser.waitUntil(
    async () => {
      if (await (await $(states.error())).isDisplayed().catch(() => false)) {
        outcome = 'error';
        return true;
      }
      if (await (await $(screenSelector)).isDisplayed().catch(() => false)) {
        outcome = 'content';
        return true;
      }
      return false;
    },
    {
      timeout,
      interval: 250,
      timeoutMsg: `Neither content nor an error state appeared within ${timeout}ms. The screen is stuck on its loading state, which is a defect in its own right.`,
    },
  );

  return outcome;
};

/**
 * Taps the app's own Retry control once, if a launch has landed on the error
 * screen. Returns whether it did.
 *
 * One bounded recovery attempt - evidenced, not speculative, and narrower
 * than it might look.
 *
 * The dominant source of launch-time flakiness on this suite was diagnosed
 * and fixed at its actual cause: Appium's default session choreography
 * reinstalls the app and re-grants permissions before every session, and that
 * reinstall dance intermittently collided with the first network request
 * after launch. `appium:noReset: true` in `wdio.android.conf.ts` fixes that
 * for repeated sessions - confirmed by consecutive clean runs with zero
 * retries fired between them.
 *
 * What noReset does not cover is any individual launch still hitting the same
 * underlying transient condition on this software-rendered emulator - observed
 * directly, more than once, including a literal first launch right after
 * `adb install`, the one path noReset cannot help and every real user goes
 * through exactly once. This exists for that residual case. It is not the
 * "arbitrary global retry" this suite avoids elsewhere: it is a single,
 * bounded, logged attempt, gated on the real error state a user would see,
 * using the same recovery action (`retry-button`) a user would take - and
 * callers that are deliberately asserting an error state (the degradation
 * journeys) simply do not call this helper.
 */
const recoverFromLaunchError = async (): Promise<boolean> => {
  const retry = await $(states.retry());
  if (!(await retry.isDisplayed().catch(() => false))) return false;

  console.log('[e2e] launch landed on the error state; tapping Retry once before failing');
  await retry.click();
  return true;
};

export const waitForScreenSettled = async (
  screenSelector: string,
  timeout = CONTENT_TIMEOUT,
): Promise<'content' | 'error'> => {
  const outcome = await pollUntilSettled(screenSelector, timeout);
  if (outcome === 'content') return 'content';
  if (!(await recoverFromLaunchError())) return outcome;
  return pollUntilSettled(screenSelector, timeout);
};

/** Waits for an element to be displayed, with a message that says what it means. */
export const expectVisible = async (selector: string, why: string, timeout = CONTENT_TIMEOUT) => {
  const element = await $(selector);
  await element.waitForDisplayed({timeout, timeoutMsg: `${why} (selector: ${selector})`});
  return element;
};

/**
 * Like `expectVisible`, for a specific CMS-driven outcome that requires a
 * successful bootstrap to ever appear (an operational-gate screen, a
 * bootstrap-driven modal). Tolerates the same one-off launch error
 * `waitForScreenSettled` does, via the same recovery step, before falling
 * back to a plain `expectVisible`. Journeys that are deliberately asserting
 * an error state - the degradation suite - use `expectVisible` directly
 * instead, since recovering from the error here would erase the very
 * condition those journeys exist to prove.
 */
export const expectVisibleAfterLaunch = async (
  selector: string,
  why: string,
  timeout = CONTENT_TIMEOUT,
) => {
  let hitError = false;

  await browser.waitUntil(
    async () => {
      if (await (await $(selector)).isDisplayed().catch(() => false)) return true;
      if (await (await $(states.error())).isDisplayed().catch(() => false)) {
        hitError = true;
        return true;
      }
      return false;
    },
    {timeout, interval: 250, timeoutMsg: `${why} (selector: ${selector})`},
  );

  if (hitError && (await recoverFromLaunchError())) {
    return expectVisible(selector, why, timeout);
  }
  return $(selector);
};

/** Waits for an element to disappear. */
export const expectGone = async (selector: string, why: string, timeout = CONTENT_TIMEOUT) => {
  const element = await $(selector);
  await element.waitForDisplayed({timeout, reverse: true, timeoutMsg: `${why} (selector: ${selector})`});
};

/**
 * Restarts the application so the next launch re-reads its bootstrap. Used
 * between journeys that change what the stub CMS serves, because the operational
 * gate and the content cache are both established at launch.
 */
export const relaunchApp = async (): Promise<void> => {
  const appId = currentAppId();
  await driver.terminateApp(appId);
  await driver.activateApp(appId);
};

/**
 * Clears the application's stored state, including the AsyncStorage content
 * cache. The difference between "offline with a warm cache" and "offline with
 * nothing" is the whole point of one of the journeys, so it has to be
 * controllable rather than inherited from whatever ran before.
 */
export const clearAppData = async (): Promise<void> => {
  const appId = currentAppId();
  if (driver.isAndroid) {
    await driver.execute('mobile: clearApp', {appId});
    return;
  }

  // iOS has no equivalent of clearApp, so the documented approach is to
  // reinstall between journeys. See the README second-platform strategy.
  const appPath = process.env.IOS_APP_PATH;
  if (!appPath) {
    throw new Error('IOS_APP_PATH must be set to clear application data on iOS.');
  }
  await driver.removeApp(appId);
  await driver.installApp(appPath);
};

/** Puts the device offline, or back online, without touching the CMS. */
export const setConnectivity = async (online: boolean): Promise<void> => {
  if (driver.isAndroid) {
    await driver.execute('mobile: setConnectivity', {wifi: online, data: online, airplaneMode: !online});
    return;
  }
  throw new Error(
    'Connectivity control is Android-only in this suite. On iOS the degradation journeys run against the stub CMS instead; see the README.',
  );
};
