import fs from 'node:fs/promises';
import path from 'node:path';

import {remote, type Browser} from 'webdriverio';

import {appiumConnection, capabilities, platform} from './config';

type TestResult = {name: string; passed: boolean; error?: string};

const reportPath = path.resolve(process.env.APPIUM_REPORT_PATH || 'reports/appium/results.json');
const results: TestResult[] = [];
let driver: Browser | undefined;

const run = async (name: string, test: () => Promise<void>) => {
  try {
    await test();
    results.push({name, passed: true});
  } catch (error) {
    results.push({name, passed: false, error: error instanceof Error ? error.message : String(error)});
    if (driver) {
      const screenshotPath = path.resolve(`reports/appium/${name.replaceAll(/[^a-z0-9]+/gi, '-').toLowerCase()}.png`);
      await driver.saveScreenshot(screenshotPath).catch(() => undefined);
    }
  }
};

const waitFor = async (selector: string) => {
  const locator = platform === 'android'
    ? `android=new UiSelector().resourceId("${selector}")`
    : `-ios predicate string:name == "${selector}" OR label == "${selector}"`;
  const element = await driver!.$(locator);
  await element.waitForDisplayed({timeout: platform === 'ios' ? 60_000 : 20_000});
  return element;
};

const openDeepLink = async (deepLinkPath: string) => {
  const url = `casamaiz://${deepLinkPath.replace(/^\//, '')}`;
  if (platform === 'android') {
    await driver!.execute('mobile: deepLink', {
      url,
      package: process.env.APPIUM_APP_PACKAGE || 'com.mobilerestaurant',
    });
    return;
  }
  await driver!.url(url);
};

const main = async () => {
  driver = await remote({...appiumConnection, capabilities});
  const appId = platform === 'android'
    ? process.env.APPIUM_APP_PACKAGE || 'com.mobilerestaurant'
    : process.env.APPIUM_BUNDLE_ID || 'org.reactjs.native.example.MobileRestaurant';
  await driver.activateApp(appId);
  if (platform === 'android') {
    await openDeepLink('/');
  }

  await run('launches the app on the home content surface', async () => {
    await waitFor('cms-page-home');
  });

  await run('navigates from Home to Menu using the app navigation', async () => {
    await (await waitFor('tab-menu')).click();
    await waitFor('cms-page-menu');
  });

  await run('opens the Privacy document through the supported deep link', async () => {
    await openDeepLink('/legal/privacy_policy');
    await waitFor('legal-privacy_policy');
  });

  await run('shows a recovery action for an unavailable legal document', async () => {
    await openDeepLink('/legal/does-not-exist');
    await waitFor('screen-error');
    await waitFor('retry-button');
  });
};

const runAppium = async () => {
  try {
    await main();
  } catch (error) {
    results.push({name: 'Appium session startup', passed: false, error: error instanceof Error ? error.message : String(error)});
  } finally {
    if (driver) {
      await driver.deleteSession();
    }
    await fs.mkdir(path.dirname(reportPath), {recursive: true});
    await fs.writeFile(reportPath, `${JSON.stringify({results}, null, 2)}\n`);
    if (results.some(result => !result.passed)) {
      process.exitCode = 1;
    }
  }
};

void runAppium();