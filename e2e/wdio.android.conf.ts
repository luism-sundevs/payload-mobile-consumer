import {mkdirSync, writeFileSync} from 'node:fs';
import {join, resolve} from 'node:path';

import {StubCMS, StubControlClient} from './stub/cms';

/**
 * Android end-to-end configuration.
 *
 * Appium + WebdriverIO drives the installed APK without touching the native
 * build, which is why it was chosen over Detox: the Gradle build for this
 * project is already the single largest environment risk, and Detox requires
 * native changes to it. Maestro was ruled out because its CLI does not run
 * natively on Windows. The full reasoning is in the README.
 *
 * Two profiles, selected with E2E_PROFILE:
 *
 *   live  - the real public CMS, read-only, for the happy-path journeys.
 *   stub  - a local controllable CMS for the degradation journeys, so a failure
 *           scenario is deterministic and never depends on the shared
 *           environment being broken at the right moment.
 */

const PROFILE = (process.env.E2E_PROFILE ?? 'live') as 'live' | 'stub';
const STUB_PORT = Number(process.env.E2E_STUB_PORT ?? 8787);
const ARTIFACTS = resolve(__dirname, 'artifacts');
const APK =
  process.env.ANDROID_APP_PATH ??
  resolve(__dirname, '..', 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');

const stub = new StubCMS(STUB_PORT);

/**
 * Exposed to the specs so they can switch the stub's behaviour mid-journey.
 *
 * This is a `StubControlClient`, not the `stub` object above, and that
 * distinction is load-bearing. `@wdio/local-runner` executes spec files in a
 * worker process separate from the one that runs `onPrepare` below - a spec
 * file mutating `stub` directly would be mutating a dead copy in its own
 * process, invisible to the real server. The control client talks to the real
 * server over HTTP instead, which is the one channel that actually crosses
 * that process boundary. See the comment on `StubCMS` for how this was found.
 */
export const stubCMS = new StubControlClient(`http://127.0.0.1:${STUB_PORT}`);

export const config: WebdriverIO.Config = {
  runner: 'local',
  framework: 'mocha',
  specs: [join(__dirname, 'specs', '**', '*.e2e.ts')],
  // The degradation journeys relaunch the application and toggle connectivity
  // on a single emulator, so they cannot share a device with anything else.
  // Disabled deliberately rather than by omission; see the README.
  maxInstances: 1,
  logLevel: (process.env.E2E_LOG_LEVEL as WebdriverIO.Config['logLevel']) ?? 'warn',
  // No global retries. A journey that only passes on the second attempt is
  // reporting a real problem, and hiding it behind a retry is how a suite stops
  // being worth reading.
  specFileRetries: 0,
  waitforTimeout: 20_000,
  connectionRetryTimeout: 120_000,
  connectionRetryCount: 2,

  services: [
    [
      'appium',
      {
        args: {address: '127.0.0.1', port: 4723, relaxedSecurity: true},
        logPath: ARTIFACTS,
      },
    ],
  ],
  port: 4723,

  capabilities: [
    {
      platformName: 'Android',
      'appium:automationName': 'UiAutomator2',
      'appium:deviceName': process.env.ANDROID_DEVICE ?? 'casamaiz_api36',
      'appium:avd': process.env.ANDROID_AVD ?? 'casamaiz_api36',
      'appium:app': APK,
      'appium:appPackage': 'com.mobilerestaurant',
      'appium:autoGrantPermissions': true,
      // Isolated root cause: a plain `adb shell am start` on this device loads
      // content correctly on the very first cold launch, every time. The same
      // launch driven by Appium's default session choreography (reinstall +
      // permission-grant dance before every session) intermittently fails its
      // first network request. noReset skips that choreography for an already
      // -installed app, matching the path that is known to work. Journeys that
      // need genuinely fresh app state still get it explicitly via
      // `clearAppData()` inside the test, which is unaffected by this setting.
      'appium:noReset': true,
      'appium:newCommandTimeout': 180,
      'appium:avdLaunchTimeout': 300_000,
      'appium:uiautomator2ServerLaunchTimeout': 120_000,
      // The application reads CMS_URL at build time through react-native-config,
      // so the stub profile requires an APK built against the stub address.
      // The npm script does that; see README "Mobile end-to-end".
    },
  ],

  mochaOpts: {ui: 'bdd', timeout: 180_000},

  reporters: [
    'spec',
    [
      'junit',
      {
        outputDir: resolve(__dirname, '..', 'reports'),
        outputFileFormat: () => 'e2e-android-junit.xml',
      },
    ],
  ],

  onPrepare: async () => {
    mkdirSync(ARTIFACTS, {recursive: true});
    if (PROFILE === 'stub') {
      await stub.start();
      console.log(`[e2e] stub CMS listening on ${StubCMS.urlForEmulator(STUB_PORT)}`);
    } else {
      console.log('[e2e] running against the public CMS, read-only');
    }
  },

  onComplete: async () => {
    if (PROFILE === 'stub') await stub.stop();
  },

  beforeTest: async () => {
    // Runs in the worker process, so this goes through the same control
    // client the specs use - `stub.reset()` here would hit the same dead
    // copy the specs used to hit.
    if (PROFILE === 'stub') await stubCMS.reset();
  },

  /**
   * Failure artifacts. A device failure that leaves nothing behind costs an
   * afternoon to reproduce, so every failed journey writes a screenshot, the
   * page source at the moment of failure, and the device log.
   */
  afterTest: async (test, _context, {passed}) => {
    if (passed) return;

    const slug = `${test.parent} ${test.title}`.replace(/\W+/g, '-').slice(0, 80);
    const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    const prefix = join(ARTIFACTS, `${stamp}-${slug}`);

    await browser.saveScreenshot(`${prefix}.png`).catch(() => undefined);

    // The accessibility tree at the moment of failure answers "was the element
    // missing, or was it there under a different identifier?" - which is the
    // first question every device failure raises.
    await browser
      .getPageSource()
      .then(source => writeFileSync(`${prefix}-source.xml`, source))
      .catch(() => undefined);

    await browser
      .getLogs('logcat')
      .then(logs => writeFileSync(`${prefix}-logcat.log`, logs.map(entry => JSON.stringify(entry)).join('\n')))
      .catch(() => undefined);
  },
};
