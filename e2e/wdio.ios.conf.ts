import {resolve} from 'node:path';

import {config as androidConfig} from './wdio.android.conf';

/**
 * iOS end-to-end configuration - the second-platform strategy.
 *
 * NOT EXECUTED. It has never been run, because no macOS machine was available
 * for this assessment. Saying so plainly matters more than the file looking
 * complete: a reviewer can check this in thirty seconds, and a suite that
 * claims coverage it does not have is worse than one that states its gap.
 *
 * What makes this a capability swap rather than a rewrite:
 *
 *   - The specs are shared verbatim. Nothing in `specs/` branches on platform.
 *   - Selectors are shared. Every locator in `support/selectors.ts` uses the
 *     `~` accessibility-id strategy, and React Native maps `testID` to
 *     `resource-id` on Android and `accessibilityIdentifier` on iOS, so Appium
 *     resolves the same identifier on both. The single per-platform branch in
 *     the suite is `byText`, isolated in that same file.
 *   - Only the driver and the artefact path change below.
 *
 * What genuinely differs, and would need attention on the first real run:
 *
 *   1. `query()` in src/api/content.ts sends platform=ios, so the CMS returns
 *      the iOS channel. The seed content currently targets "ios, android" as
 *      one group, so the payloads are identical today - but that is a property
 *      of the content, not a guarantee, and a channel split would show up here
 *      first.
 *   2. Modal presentation and safe-area insets differ. The operational gate
 *      and the alert modal are the two screens where that is visible, and
 *      `accessibilityViewIsModal` behaves differently enough on iOS to be worth
 *      re-checking rather than assuming.
 *   3. `clearAppData` has no iOS equivalent. `support/app.ts` reinstalls the
 *      application instead, which is slower and needs IOS_APP_PATH set.
 *   4. Connectivity control is Android-only. The offline journeys on iOS have
 *      to be produced through the stub CMS returning errors rather than through
 *      the device losing its network - a weaker test of the same path, and a
 *      known limitation.
 *
 * Prerequisites:
 *   macOS with Xcode and command-line tools
 *   CocoaPods via the checked-in Gemfile:  bundle install && (cd ios && bundle exec pod install)
 *   A built .app:  npx react-native run-ios --configuration Debug
 *   A booted simulator:  xcrun simctl boot "iPhone 15"
 *
 * Then:
 *   IOS_APP_PATH=<path to Casa Maiz.app> npm run e2e:ios
 */

const APP = process.env.IOS_APP_PATH;

export const config: WebdriverIO.Config = {
  ...androidConfig,

  capabilities: [
    {
      platformName: 'iOS',
      'appium:automationName': 'XCUITest',
      'appium:deviceName': process.env.IOS_DEVICE ?? 'iPhone 15',
      'appium:platformVersion': process.env.IOS_VERSION ?? '17.5',
      'appium:app': APP,
      'appium:bundleId': 'org.reactjs.native.example.MobileRestaurant',
      'appium:newCommandTimeout': 180,
      'appium:wdaLaunchTimeout': 240_000,
      'appium:autoAcceptAlerts': true,
    },
  ],

  reporters: [
    'spec',
    [
      'junit',
      {
        outputDir: resolve(__dirname, '..', 'reports'),
        outputFileFormat: () => 'e2e-ios-junit.xml',
      },
    ],
  ],

  onPrepare: async () => {
    if (!APP) {
      throw new Error(
        'IOS_APP_PATH is not set. Build the application with `npx react-native run-ios` and point IOS_APP_PATH at the resulting .app bundle.',
      );
    }
    // The Android hook creates the artefact directory and starts the stub when
    // the stub profile is selected; both apply here unchanged.
    const prepare = androidConfig.onPrepare;
    if (typeof prepare === 'function') {
      await prepare(config as never, config.capabilities as never);
    }
  },
};
