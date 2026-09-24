/**
 * Selectors for the mobile end-to-end suite.
 *
 * Everything is addressed through the `~` accessibility-id strategy, which is
 * the one strategy that survives the platform swap: React Native maps `testID`
 * to `resource-id` on Android and to `accessibilityIdentifier` on iOS, and
 * Appium's accessibility-id locator resolves to the right one on each. A
 * `android=new UiSelector()` locator would work today and have to be rewritten
 * for the iOS run.
 *
 * Every identifier below already exists in the shipped application. None was
 * added for the tests, which is deliberate: an end-to-end suite that needs the
 * product changed before it can see anything is describing a testability
 * problem, and the right response is to fix that in the component layer where
 * it is cheap, not to sprinkle identifiers until the device suite passes.
 */

/** Tab bar controls, from `RootNavigator`'s `tabBarButtonTestID`. */
export const tabs = {
  home: '~tab-home',
  menu: '~tab-menu',
  reservations: '~tab-reservations',
  reorder: '~tab-reorder',
} as const;

/** CMS-driven alerts. */
export const alerts = {
  topBar: '~content-alert-top-bar',
  modal: '~content-alert-modal',
  dismissTopBar: '~dismiss-top-bar-alert',
  dismissModal: '~dismiss-modal-alert',
} as const;

/** Screen-level states. */
export const states = {
  loading: '~screen-loading',
  error: '~screen-error',
  retry: '~retry-button',
  offlineBanner: '~offline-content-banner',
  imagePlaceholder: '~image-placeholder',
} as const;

/** Operational gate: maintenance and app-update presentation. */
export const operational = {
  maintenanceScreen: '~maintenance-screen',
  maintenanceRetry: '~maintenance-retry-button',
  notice: '~operational-notice',
  updateModal: '~app-update-modal',
  updateNow: '~update-now-button',
  updateLater: '~update-later-button',
  updateCheckAgain: '~update-check-again-button',
} as const;

/** Screens reachable from the tab bar or a CMS destination. */
export const screens = {
  reservations: '~reservations-screen',
  reorder: '~reorder-screen',
  /** CMSPageScreen renders `cms-page-<slug>` and `cms-page-<slug>-list`. */
  cmsPage: (slug: string) => `~cms-page-${slug}`,
  cmsPageList: (slug: string) => `~cms-page-${slug}-list`,
} as const;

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
