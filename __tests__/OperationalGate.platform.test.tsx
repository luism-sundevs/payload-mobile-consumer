import {fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';
import {Linking, Platform} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {OperationalGate} from '../src/components/OperationalGate';
import {useAppContent} from '../src/context/AppContentContext';
import type {Bootstrap} from '../src/types/content';

jest.mock('../src/context/AppContentContext', () => ({
  useAppContent: jest.fn(),
}));

const useAppContentMock = useAppContent as jest.MockedFunction<typeof useAppContent>;

const metrics = {
  frame: {height: 844, width: 390, x: 0, y: 0},
  insets: {bottom: 34, left: 0, right: 0, top: 47},
};

const renderGate = async () =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <OperationalGate>
        <></>
      </OperationalGate>
    </SafeAreaProvider>,
  );

const appContent = (bootstrap: Bootstrap) => ({
  bootstrap,
  error: null,
  loading: false,
  refresh: jest.fn().mockResolvedValue(undefined),
  stale: false,
});

const recommendedUpdate = (): Bootstrap => ({
  featureFlags: {},
  promotions: [],
  operationalControls: {
    mode: 'notice',
    bannerMessage: 'Kitchen closes at 22:30.',
    appUpdate: {
      policy: 'recommended',
      recommendedVersion: '9.9.9',
      iosStoreUrl: 'https://apps.apple.com/app/casa-maiz',
      androidStoreUrl: 'https://play.google.com/store/apps/details?id=com.mobilerestaurant',
      message: 'Update for the new menu.',
    },
  },
});

test('opens the iOS store URL on ios and the Play Store URL on android', async () => {
  useAppContentMock.mockReturnValue(appContent(recommendedUpdate()));
  const canOpen = jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
  const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  const originalOS = Platform.OS;

  Object.defineProperty(Platform, 'OS', {configurable: true, get: () => 'ios'});
  const ios = await renderGate();
  expect(screen.getByTestId('operational-notice')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('update-now-button'));
  expect(openURL).toHaveBeenCalledWith('https://apps.apple.com/app/casa-maiz');
  await ios.unmount();

  openURL.mockClear();
  Object.defineProperty(Platform, 'OS', {configurable: true, get: () => 'android'});
  await renderGate();
  await fireEvent.press(screen.getByTestId('update-now-button'));
  expect(openURL).toHaveBeenCalledWith(
    'https://play.google.com/store/apps/details?id=com.mobilerestaurant',
  );
  expect(canOpen).toHaveBeenCalled();
  Object.defineProperty(Platform, 'OS', {configurable: true, get: () => originalOS});
});
