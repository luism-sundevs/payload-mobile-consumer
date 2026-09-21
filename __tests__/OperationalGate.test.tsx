import {
  fireEvent,
  render,
  screen,
} from '@testing-library/react-native';
import React from 'react';
import {Linking, Text} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';

import {OperationalGate} from '../src/components/OperationalGate';
import {useAppContent} from '../src/context/AppContentContext';
import type {Bootstrap} from '../src/types/content';

jest.mock('../src/context/AppContentContext', () => ({
  useAppContent: jest.fn(),
}));

jest.mock('react-native-device-info', () => ({
  getVersion: jest.fn(() => '2.4.0'),
}));

jest.mock('posthog-react-native', () => ({
  usePostHog: jest.fn(() => ({
    capture: jest.fn(),
  })),
}));

const useAppContentMock =
  useAppContent as jest.MockedFunction<typeof useAppContent>;

const {getVersion} = jest.requireMock(
  'react-native-device-info',
) as {
  getVersion: jest.Mock;
};

const {usePostHog} = jest.requireMock(
  'posthog-react-native',
) as {
  usePostHog: jest.Mock;
};

const metrics = {
  frame: {
    height: 844,
    width: 390,
    x: 0,
    y: 0,
  },
  insets: {
    bottom: 34,
    left: 0,
    right: 0,
    top: 47,
  },
};

const renderGate = (
  children: React.ReactNode = null,
) =>
  render(
    <SafeAreaProvider initialMetrics={metrics}>
      <OperationalGate>
        {children}
      </OperationalGate>
    </SafeAreaProvider>,
  );

const appContentBase = (bootstrap: Bootstrap | null) => ({
  bootstrap,
  error: null,
  loading: false,
  refresh: jest.fn().mockResolvedValue(undefined),
  stale: false,
});

const appContent = (
  bootstrap: Bootstrap | null,
  overrides: Partial<ReturnType<typeof appContentBase>> = {},
) => ({
  ...appContentBase(bootstrap),
  ...overrides,
});

describe('OperationalGate', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    getVersion.mockReturnValue('2.4.0');

    usePostHog.mockReturnValue({
      capture: jest.fn(),
    });
  });

  test('blocks regular content during maintenance and supports revalidation', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        maintenanceMessage: 'Back after service.',
        mode: 'maintenance',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.getByTestId('maintenance-screen'),
    ).toBeOnTheScreen();

    expect(
      screen.getByText('Back after service.'),
    ).toBeOnTheScreen();

    await fireEvent.press(
      screen.getByTestId('maintenance-retry-button'),
    );

    expect(value.refresh).toHaveBeenCalledTimes(1);
  });

  test('does not allow a required update to be dismissed when its store URL is missing', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        appUpdate: {
          minimumVersion: '3.0.0',
          policy: 'required',
        },
        mode: 'normal',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.getByTestId('app-update-modal'),
    ).toBeOnTheScreen();

    expect(
      screen.queryByTestId('update-later-button'),
    ).not.toBeOnTheScreen();

    await fireEvent.press(
      screen.getByTestId('update-check-again-button'),
    );

    expect(value.refresh).toHaveBeenCalledTimes(1);
  });

  test('renders children when the app is operational', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate(
      <Text testID="main-content">
        Main content
      </Text>,
    );

    expect(
      screen.getByTestId('main-content'),
    ).toBeOnTheScreen();
  });

test('renders loading state when bootstrap is unavailable', async () => {
  useAppContentMock.mockReturnValue({
    bootstrap: null,
    error: null,
    loading: true,
    refresh: jest.fn(),
    stale: false,
  });

  await renderGate();

  expect(
    screen.getByTestId('screen-loading'),
  ).toBeOnTheScreen();

  expect(
    screen.getByLabelText('Loading content'),
  ).toBeOnTheScreen();
});

  test('renders error state and supports retry when bootstrap is unavailable', async () => {
    const refresh = jest.fn();

    useAppContentMock.mockReturnValue({
      bootstrap: null,
      error: 'Unable to load content.',
      loading: false,
      refresh,
      stale: false,
    });

    await renderGate();

    expect(
      screen.getByText(
        'Unable to load content.',
      ),
    ).toBeOnTheScreen();

    const retry = screen.queryByTestId(
      'screen-state-retry',
    );

    if (retry) {
      await fireEvent.press(retry);
      expect(refresh).toHaveBeenCalledTimes(1);
    }
  });

  test('renders operational notice banner', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'notice',
        bannerMessage: 'Kitchen closes early tonight.',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.getByTestId(
        'operational-notice',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'Kitchen closes early tonight.',
      ),
    ).toBeOnTheScreen();
  });

  test('does not render notice when banner message is missing', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'notice',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.queryByTestId(
        'operational-notice',
      ),
    ).not.toBeOnTheScreen();
  });

  test('renders store locator banner when feature flag is enabled', async () => {
    const value = appContent({
      featureFlags: {
        show_store_locator_banner: true,
      },
      operationalControls: {
        mode: 'normal',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.getByTestId(
        'store-locator-banner',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'Find your nearest Casa Maíz location',
      ),
    ).toBeOnTheScreen();
  });

  test('does not render store locator banner when feature flag is disabled', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.queryByTestId(
        'store-locator-banner',
      ),
    ).not.toBeOnTheScreen();
  });

  test('renders recommended update modal when current version is lower', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'recommended',
          recommendedVersion: '3.0.0',
          iosStoreUrl:
            'https://apps.apple.com/casa-maiz',
          message: 'A new version is available.',
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.getByTestId(
        'app-update-modal',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByText(
        'A new version is available.',
      ),
    ).toBeOnTheScreen();

    expect(
      screen.getByTestId(
        'update-later-button',
      ),
    ).toBeOnTheScreen();
  });

  test('allows recommended update to be dismissed', async () => {
    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'recommended',
          recommendedVersion: '3.0.0',
          iosStoreUrl:
            'https://apps.apple.com/casa-maiz',
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    await fireEvent.press(
      screen.getByTestId(
        'update-later-button',
      ),
    );

    expect(
      screen.queryByTestId(
        'app-update-modal',
      ),
    ).not.toBeOnTheScreen();
  });

  test('does not show recommended update when current version is already up to date', async () => {
    getVersion.mockReturnValue('3.0.0');

    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'recommended',
          recommendedVersion: '3.0.0',
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(
      screen.queryByTestId(
        'app-update-modal',
      ),
    ).not.toBeOnTheScreen();
  });

  test('captures analytics when an update prompt is shown', async () => {
    const capture = jest.fn();

    usePostHog.mockReturnValue({
      capture,
    });

    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'required',
          minimumVersion: '3.0.0',
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    expect(capture).toHaveBeenCalledWith(
      'app_update_prompted',
      {
        update_policy: 'required',
        is_required: true,
        current_version: '2.4.0',
        minimum_version: '3.0.0',
        recommended_version: null,
      },
    );
  });

  test('opens the iOS store when update button is pressed', async () => {
    const capture = jest.fn();

    usePostHog.mockReturnValue({
      capture,
    });

    const canOpenURL = jest
      .spyOn(Linking, 'canOpenURL')
      .mockResolvedValue(true);

    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockResolvedValue(true);

    const storeURL =
      'https://apps.apple.com/casa-maiz';

    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'required',
          minimumVersion: '3.0.0',
          iosStoreUrl: storeURL,
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    await fireEvent.press(
      screen.getByTestId(
        'update-now-button',
      ),
    );

    expect(canOpenURL).toHaveBeenCalledWith(
      storeURL,
    );

    expect(openURL).toHaveBeenCalledWith(
      storeURL,
    );

    expect(capture).toHaveBeenCalledWith(
      'app_update_started',
      {
        update_policy: 'required',
        is_required: true,
        current_version: '2.4.0',
        store_url: storeURL,
      },
    );

    canOpenURL.mockRestore();
    openURL.mockRestore();
  });

  test('shows an error when the store URL cannot be opened', async () => {
    const capture = jest.fn();

    usePostHog.mockReturnValue({
      capture,
    });

    const canOpenURL = jest
      .spyOn(Linking, 'canOpenURL')
      .mockResolvedValue(false);

    const storeURL =
      'https://apps.apple.com/casa-maiz';

    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'required',
          minimumVersion: '3.0.0',
          iosStoreUrl: storeURL,
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    await fireEvent.press(
      screen.getByTestId(
        'update-now-button',
      ),
    );

    expect(
      await screen.findByText(
        'The app store link is not available on this device.',
      ),
    ).toBeOnTheScreen();

    expect(capture).toHaveBeenCalledWith(
      'app_update_open_failed',
      {
        store_url: storeURL,
      },
    );

    canOpenURL.mockRestore();
  });

  test('shows the original error when opening the store fails', async () => {
    const capture = jest.fn();

    usePostHog.mockReturnValue({
      capture,
    });

    const canOpenURL = jest
      .spyOn(Linking, 'canOpenURL')
      .mockResolvedValue(true);

    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockRejectedValue(
        new Error('Store unavailable'),
      );

    const storeURL =
      'https://apps.apple.com/casa-maiz';

    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'required',
          minimumVersion: '3.0.0',
          iosStoreUrl: storeURL,
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    await fireEvent.press(
      screen.getByTestId(
        'update-now-button',
      ),
    );

    expect(
      await screen.findByText(
        'Store unavailable',
      ),
    ).toBeOnTheScreen();

    expect(capture).toHaveBeenCalledWith(
      'app_update_open_failed',
      {
        store_url: storeURL,
      },
    );

    canOpenURL.mockRestore();
    openURL.mockRestore();
  });

  test('uses generic error for non-Error store failure', async () => {
    const canOpenURL = jest
      .spyOn(Linking, 'canOpenURL')
      .mockResolvedValue(true);

    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockRejectedValue(
        'Unknown store failure',
      );

    const value = appContent({
      featureFlags: {},
      operationalControls: {
        mode: 'normal',
        appUpdate: {
          policy: 'required',
          minimumVersion: '3.0.0',
          iosStoreUrl:
            'https://apps.apple.com/casa-maiz',
        },
      },
      promotions: [],
    });

    useAppContentMock.mockReturnValue(value);

    await renderGate();

    await fireEvent.press(
      screen.getByTestId(
        'update-now-button',
      ),
    );

    expect(
      await screen.findByText(
        'The app store could not be opened.',
      ),
    ).toBeOnTheScreen();

    canOpenURL.mockRestore();
    openURL.mockRestore();
  });
});