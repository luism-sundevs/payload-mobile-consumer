import {act, fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';

import {ContentAlerts} from '../src/components/ContentAlerts';
import {CMSPageScreen} from '../src/screens/CMSPageScreen';
import {useAppContent} from '../src/context/AppContentContext';
import {useCMSPage} from '../src/context/useCMSPage';

const mockNavigate = jest.fn();
const mockCapture = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => true,
  useNavigation: () => ({getParent: () => undefined, navigate: mockNavigate}),
}));
jest.mock('posthog-react-native', () => {
  class MockPostHog {
    capture = jest.fn();
    screen = jest.fn();
  }

  return {
    __esModule: true,
    PostHogProvider: ({children}: {children: React.ReactNode}) => children,
    default: MockPostHog,
    usePostHog: () => ({capture: mockCapture, screen: jest.fn()}),
  };
});
jest.mock('../src/context/AppContentContext', () => ({useAppContent: jest.fn()}));
jest.mock('../src/context/useCMSPage', () => ({useCMSPage: jest.fn()}));

const useAppContentMock = useAppContent as jest.MockedFunction<typeof useAppContent>;
const useCMSPageMock = useCMSPage as jest.MockedFunction<typeof useCMSPage>;

beforeEach(() => {
  mockNavigate.mockReset();
  mockCapture.mockReset();
  useAppContentMock.mockReturnValue({
    bootstrap: {featureFlags: {}, promotions: []},
    error: null,
    loading: false,
    refresh: jest.fn().mockResolvedValue(undefined),
    stale: false,
  });
  useCMSPageMock.mockReturnValue({
    error: null,
    loading: false,
    page: {
      id: 'home',
      layout: [
        {blockType: 'textBlock', body: 'Rendered first from the CMS.', heading: 'First block'},
        {blockType: 'restaurantCTA', description: 'Navigate with the CMS destination.', headline: 'Second block', label: 'Open menu', href: '/menu'},
      ],
      slug: 'home',
      title: 'Home',
      updatedAt: '2026-08-08T00:00:00.000Z',
    },
    refreshing: false,
    reload: jest.fn().mockResolvedValue(undefined),
    stale: false,
  });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('renders supported CMS blocks in payload order and navigates through a CMS destination', async () => {
  const rendered = await render(<CMSPageScreen slug="home" />);

  expect(rendered.getByText('First block')).toBeOnTheScreen();
  expect(rendered.getByText('Rendered first from the CMS.')).toBeOnTheScreen();
  expect(rendered.getByText('Second block')).toBeOnTheScreen();

  fireEvent.press(rendered.getByText('Open menu'));
  expect(mockNavigate).toHaveBeenCalledWith('Menu');
});

test('keeps the CMS page usable when a block is unknown and an image is unavailable', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  useCMSPageMock.mockReturnValue({
    error: null,
    loading: false,
    page: {
      id: 'menu',
      layout: [
        {blockType: 'futurePromotion', title: 'A future CMS block'},
        {blockType: 'imageBlock', image: {alt: 'Fresh corn', id: 'missing-image'}},
        {blockType: 'textBlock', heading: 'Still available'},
      ],
      slug: 'menu',
      title: 'Menu',
      updatedAt: '2026-08-08T00:00:00.000Z',
    },
    refreshing: false,
    reload: jest.fn().mockResolvedValue(undefined),
    stale: true,
  });

  await render(<CMSPageScreen slug="menu" />);

  expect(screen.getByRole('alert')).toHaveTextContent('Offline content');
  expect(screen.getByTestId('image-placeholder')).toBeOnTheScreen();
  expect(screen.getByRole('header', {name: 'Still available'})).toBeOnTheScreen();
});

test('presents a delayed alert only after its configured delay and allows dismissal', async () => {
  jest.useFakeTimers();
  const onEvent = jest.fn();
  await render(
    <ContentAlerts
      alerts={[{
        actions: [],
        dismissible: true,
        frequency: {type: 'always'},
        id: 'delayed',
        message: 'Dinner service starts at five.',
        pageSlugs: ['home'],
        placement: 'topBar',
        priority: 1,
        revision: 1,
        title: 'Service update',
        trigger: {delayMs: 500, type: 'delay'},
      }]}
      isFocused
      onEvent={onEvent}
      onNavigate={() => undefined}
      pageLoaded
      scrollPercent={0}
      slug="home"
    />,
  );

  expect(screen.queryByRole('alert', {name: 'Service update. Dinner service starts at five.'})).toBeNull();

  await act(async () => {
    jest.advanceTimersByTime(500);
  });

  expect(screen.getByRole('alert', {name: 'Service update. Dinner service starts at five.'})).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', {name: 'Dismiss Service update'}));
  expect(screen.queryByRole('alert', {name: 'Service update. Dinner service starts at five.'})).toBeNull();
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({type: 'dismiss'}));
});