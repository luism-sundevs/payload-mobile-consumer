/**
 * Helpers shared by the mobile end-to-end journeys.
 *
 * The rule these follow: every wait is a wait for a *condition*, never for a
 * duration. There is no `driver.pause()` anywhere in this suite. A fixed sleep
 * is a guess about a machine you do not control, and it fails in exactly the
 * way that teaches a team to raise the number instead of finding the cause.
 */

import {states} from './selectors';

/**
 * The application under test. Taken from configuration rather than from the
 * live session: the session capability is typed as an open bag, and an app id
 * that silently falls back to a default would make a relaunch quietly restart
 * the wrong application.
 */
export const APP_ID = {
  android: process.env.ANDROID_APP_ID ?? 'com.mobilerestaurant',
  ios: process.env.IOS_BUNDLE_ID ?? 'org.reactjs.native.example.MobileRestaurant',
} as const;

const currentAppId = () => (driver.isAndroid ? APP_ID.android : APP_ID.ios);

/** How long a CMS-backed screen is allowed to settle before it counts as broken. */
export const CONTENT_TIMEOUT = 20_000;

/**
 * Waits until the initial content load has resolved one way or the other:
 * content, an error state, or an offline banner. Returns which one happened, so
 * a journey can assert on the outcome rather than branch silently.
 */
export const waitForScreenSettled = async (
  screenSelector: string,
  timeout = CONTENT_TIMEOUT,
): Promise<'content' | 'error'> => {
  let outcome: 'content' | 'error' = 'error';

  await browser.waitUntil(
    async () => {
      if (await (await $(states.error)).isDisplayed().catch(() => false)) {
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

/** Waits for an element to be displayed, with a message that says what it means. */
export const expectVisible = async (selector: string, why: string, timeout = CONTENT_TIMEOUT) => {
  const element = await $(selector);
  await element.waitForDisplayed({timeout, timeoutMsg: `${why} (selector: ${selector})`});
  return element;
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
