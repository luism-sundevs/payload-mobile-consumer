import {act, fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';

import {CMSPageScreen} from '../src/screens/CMSPageScreen';
import {useAppContent} from '../src/context/AppContentContext';
import {useCMSPage} from '../src/context/useCMSPage';
import type {Bootstrap, CMSPage} from '../src/types/content';

jest.mock('../src/context/AppContentContext', () => ({
  useAppContent: jest.fn(),
}));
jest.mock('../src/context/useCMSPage', () => ({
  useCMSPage: jest.fn(),
}));
jest.mock('../src/config/posthog', () => ({
  posthog: {capture: jest.fn(), screen: jest.fn()},
}));

const useAppContentMock = useAppContent as jest.MockedFunction<typeof useAppContent>;
const useCMSPageMock = useCMSPage as jest.MockedFunction<typeof useCMSPage>;

const mockNavigation = {
  navigate: jest.fn(),
  getParent: jest.fn(() => ({navigate: jest.fn()})),
};

jest.mock('@react-navigation/native', () => ({
  useIsFocused: () => true,
  useNavigation: () => mockNavigation,
}));

const page = (layout: CMSPage['layout'] = []): CMSPage => ({
  id: 'page',
  layout,
  slug: 'home',
  title: 'Casa Maíz',
  updatedAt: '2026-07-16T00:00:00.000Z',
});

const bootstrap: Bootstrap = {
  featureFlags: {},
  promotions: [],
  alerts: [],
};

beforeEach(() => {
  mockNavigation.navigate.mockReset();
  useAppContentMock.mockReturnValue({
    bootstrap,
    error: null,
    loading: false,
    refresh: jest.fn(),
    stale: false,
  });
});

test('renders CMS blocks in delivery order and navigates through a CMS CTA', async () => {
  const reload = jest.fn();
  useCMSPageMock.mockReturnValue({
    page: page([
      {blockType: 'textBlock', heading: 'From the milpa', body: 'Seasonal dishes.'},
      {blockType: 'restaurantCTA', headline: 'Your table', label: 'Open menu', href: '/menu'},
    ]),
    error: null,
    loading: false,
    refreshing: false,
    reload,
    stale: false,
  });

  await render(<CMSPageScreen slug="home" />);

  expect(screen.getByTestId('cms-page-home')).toBeOnTheScreen();
  expect(screen.getByRole('header', {name: 'From the milpa'})).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('link', {name: 'Open menu'}));
  expect(mockNavigation.navigate).toHaveBeenCalledWith('Menu');
});

test('shows a retryable empty state when the CMS delivers no blocks', async () => {
  const reload = jest.fn();
  useCMSPageMock.mockReturnValue({
    page: page([]),
    error: null,
    loading: false,
    refreshing: false,
    reload,
    stale: false,
  });

  await render(<CMSPageScreen slug="home" />);
  expect(screen.getByText('No content is available right now.')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('retry-button'));
  expect(reload).toHaveBeenCalled();
});

test('announces stale cached content to assistive technology', async () => {
  useCMSPageMock.mockReturnValue({
    page: page([{blockType: 'textBlock', heading: 'Cached heading', body: 'Body'}]),
    error: null,
    loading: false,
    refreshing: false,
    reload: jest.fn(),
    stale: true,
  });

  await render(<CMSPageScreen slug="home" />);
  expect(screen.getByTestId('offline-content-banner')).toHaveTextContent('Offline content');
  expect(screen.getByRole('alert')).toHaveTextContent('Offline content');
});

test('unknown future blocks do not crash page composition', async () => {
  useCMSPageMock.mockReturnValue({
    page: page([
      {blockType: 'futureVideoBlock', heading: 'should not render'} as never,
      {blockType: 'textBlock', heading: 'Still on the table', body: 'Visible copy'},
    ]),
    error: null,
    loading: false,
    refreshing: false,
    reload: jest.fn(),
    stale: false,
  });

  const warning = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  await act(async () => {
    await render(<CMSPageScreen slug="home" />);
  });
  expect(screen.getByText('Still on the table')).toBeOnTheScreen();
  expect(screen.queryByText('should not render')).toBeNull();
  warning.mockRestore();
});
