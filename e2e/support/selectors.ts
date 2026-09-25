/**
 * Selectors for the mobile end-to-end suite.
 *
 * CORRECTED after the first real device run. The original version of this
 * file addressed every element through Appium's `~identifier` (accessibility
 * id) strategy on the documented assumption that `testID` maps to
 * `resource-id` on Android and to `accessibilityIdentifier` on iOS, with the
 * `~` strategy resolving to the right one on each platform.
 *
 * The Android half of that assumption was wrong in a way that only showed up
 * once real content was on screen: `testID` does map to `resource-id`, but
 * Appium's UiAutomator2 driver resolves `~identifier` against `content-desc`,
 * not `resource-id`. Dumping the page source at the moment of failure showed
 * it plainly - `resource-id="tab-menu"` was present and clickable, while
 * `content-desc` on that element held "Menu" (from an unrelated
 * `tabBarAccessibilityLabel` prop), so `~tab-menu` matched nothing. Every
 * `~identifier` selector in this suite was silently broken the same way.
 *
 * `testId()` below is the fix: on Android it builds an explicit UiSelector
 * query against `resource-id`; on iOS it stays `~identifier`, because there
 * `testID` genuinely becomes `accessibilityIdentifier`, which is exactly what
 * `~` resolves against on that platform. Every exported selector is a
 * function rather than a constant string, evaluated lazily once a session
 * exists, because `driver.isAndroid` is not available at module import time.
 *
 * Every identifier below already exists in the shipped application. None was
 * added for the tests, which is deliberate: an end-to-end suite that needs the
 * product changed before it can see anything is describing a testability
 * problem, and the right response is to fix that in the component layer where
 * it is cheap, not to sprinkle identifiers until the device suite passes.
 */

/**
 * Builds a selector for a native testID, correct for whichever platform is
 * running.
 *
 * On Android, `resource-id` is queried with the bare testID string, with no
 * package prefix. React Native sets the native accessibility view-id-resource
 * name directly to the `testID` value via `AccessibilityNodeInfo`, rather than
 * through Android's compiled `R.id` resource system - so it never gains the
 * `<package>:id/` qualifier a normal compiled resource id would have. This was
 * confirmed by dumping the device's accessibility tree at the moment a test
 * failed and reading the literal `resource-id="tab-home"` attribute off it.
 */
export const testId = (id: string): string =>
  driver.isAndroid ? `android=new UiSelector().resourceId("${id}")` : `~${id}`;

/** Tab bar controls, from `RootNavigator`'s `tabBarButtonTestID`. */
export const tabs = {
  home: () => testId('tab-home'),
  menu: () => testId('tab-menu'),
  reservations: () => testId('tab-reservations'),
  reorder: () => testId('tab-reorder'),
};

/** CMS-driven alerts. */
export const alerts = {
  topBar: () => testId('content-alert-top-bar'),
  modal: () => testId('content-alert-modal'),
  dismissTopBar: () => testId('dismiss-top-bar-alert'),
  dismissModal: () => testId('dismiss-modal-alert'),
};

/** Screen-level states. */
export const states = {
  loading: () => testId('screen-loading'),
  error: () => testId('screen-error'),
  retry: () => testId('retry-button'),
  offlineBanner: () => testId('offline-content-banner'),
  imagePlaceholder: () => testId('image-placeholder'),
};

/** Operational gate: maintenance and app-update presentation. */
export const operational = {
  maintenanceScreen: () => testId('maintenance-screen'),
  maintenanceRetry: () => testId('maintenance-retry-button'),
  notice: () => testId('operational-notice'),
  updateModal: () => testId('app-update-modal'),
  updateNow: () => testId('update-now-button'),
  updateLater: () => testId('update-later-button'),
  updateCheckAgain: () => testId('update-check-again-button'),
};

/** Screens reachable from the tab bar or a CMS destination. */
export const screens = {
  reservations: () => testId('reservations-screen'),
  reorder: () => testId('reorder-screen'),
  /** CMSPageScreen renders `cms-page-<slug>` and `cms-page-<slug>-list`. */
  cmsPage: (slug: string) => testId(`cms-page-${slug}`),
  cmsPageList: (slug: string) => testId(`cms-page-${slug}-list`),
};

/**
 * Locates a control by the text an editor published, for the cases where the
 * assertion is specifically that CMS-authored copy reached the device. Appium
 * has no cross-platform text locator, so this is the one place a per-platform
 * branch is unavoidable - it is isolated here rather than spread through the
 * specs.
 */
export const byText = (text: string): string =>
  driver.isAndroid
    ? `android=new UiSelector().textContains("${text}")`
    : `-ios predicate string:label CONTAINS "${text}"`;
