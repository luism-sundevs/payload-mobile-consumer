import path from 'node:path';

export const platform = (process.env.APPIUM_PLATFORM || 'android').toLowerCase();
const isAndroid = platform === 'android';
const isIOS = platform === 'ios';

if (!isAndroid && !isIOS) {
  throw new Error('APPIUM_PLATFORM must be either "android" or "ios".');
}

const appPath = process.env.APPIUM_APP_PATH || (isAndroid
  ? path.resolve('android/app/build/outputs/apk/debug/app-debug.apk')
  : undefined);
const noReset = process.env.APPIUM_NO_RESET === 'true';

export const capabilities = {
  ...(appPath ? {'appium:app': appPath} : {}),
  'appium:automationName': isAndroid ? 'UiAutomator2' : 'XCUITest',
  'appium:deviceName': process.env.APPIUM_DEVICE_NAME || (isAndroid ? 'Android Emulator' : 'iPhone 16'),
  'appium:newCommandTimeout': 120,
  'appium:noReset': noReset,
  platformName: isAndroid ? 'Android' : 'iOS',
  ...(isAndroid ? {
    'appium:appActivity': process.env.APPIUM_APP_ACTIVITY || '.MainActivity',
    'appium:appPackage': process.env.APPIUM_APP_PACKAGE || 'com.mobilerestaurant',
  } : {}),
  ...(isIOS ? {'appium:bundleId': process.env.APPIUM_BUNDLE_ID || 'org.reactjs.native.example.MobileRestaurant'} : {}),
};

export const appiumConnection = {
  hostname: process.env.APPIUM_HOST || '127.0.0.1',
  port: Number(process.env.APPIUM_PORT || 4723),
  path: process.env.APPIUM_PATH || '/',
};