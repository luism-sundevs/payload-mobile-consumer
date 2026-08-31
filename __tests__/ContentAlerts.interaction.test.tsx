import {act, fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';

import {ContentAlerts} from '../src/components/ContentAlerts';
import type {ContentAlert} from '../src/types/content';

const alert = (overrides: Partial<ContentAlert> = {}): ContentAlert => ({
  actions: [{href: '/legal/privacy_policy', label: 'Read privacy'}],
  dismissible: true,
  frequency: {type: 'always'},
  id: 'closure',
  message: 'Kitchen closes at 22:30.',
  pageSlugs: [],
  placement: 'topBar',
  priority: 10,
  revision: '1',
  title: 'Closing notice',
  trigger: {type: 'load'},
  ...overrides,
});

test('dismisses a CMS alert and exposes accessible name, role, and live region', async () => {
  const onNavigate = jest.fn();
  const onEvent = jest.fn();

  await act(async () => {
    render(
      <ContentAlerts
        alerts={[alert()]}
        isFocused
        onEvent={onEvent}
        onNavigate={onNavigate}
        pageLoaded
        scrollPercent={0}
        slug="home"
      />,
    );
  });

  expect(screen.getByTestId('content-alert-top-bar')).toBeOnTheScreen();
  expect(screen.getByRole('alert')).toHaveTextContent('Closing notice');
  expect(screen.getByLabelText('Dismiss Closing notice')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('link', {name: 'Read privacy'}));
  expect(onNavigate).toHaveBeenCalledWith('/legal/privacy_policy');

  await fireEvent.press(screen.getByTestId('dismiss-top-bar-alert'));
  expect(screen.queryByTestId('content-alert-top-bar')).toBeNull();
  expect(onEvent).toHaveBeenCalledWith(expect.objectContaining({type: 'dismiss'}));
});

test('presents a delayed alert when fake timers reach the CMS delay, not after a real sleep', async () => {
  jest.useFakeTimers();
  try {
    await act(async () => {
      render(
        <ContentAlerts
          alerts={[alert({title: 'Delayed notice', trigger: {type: 'delay', delayMs: 2500}})]}
          isFocused
          onNavigate={jest.fn()}
          pageLoaded
          scrollPercent={0}
          slug="home"
        />,
      );
    });

    expect(screen.queryByText('Delayed notice')).toBeNull();

    await act(async () => {
      jest.advanceTimersByTime(2500);
    });

    expect(screen.getByText('Delayed notice')).toBeOnTheScreen();
  } finally {
    jest.useRealTimers();
  }
});
