import {act, render, screen, waitFor} from '@testing-library/react-native';
import React from 'react';
import {Text} from 'react-native';

import {AppContentProvider, useAppContent} from '../src/context/AppContentContext';
import {contentAPI} from '../src/api/content';

jest.mock('../src/api/content', () => ({
  contentAPI: {
    bootstrap: jest.fn(),
  },
}));

const bootstrapAPI = contentAPI.bootstrap as jest.MockedFunction<typeof contentAPI.bootstrap>;

const Probe = () => {
  const {bootstrap, error, loading, stale, refresh} = useAppContent();
  return (
    <>
      <Text testID="loading">{String(loading)}</Text>
      <Text testID="stale">{String(stale)}</Text>
      <Text testID="error">{error ?? ''}</Text>
      <Text testID="flag">{bootstrap?.featureFlags.enable_new_home ? 'new-home' : 'classic'}</Text>
      <Text testID="refresh" onPress={() => refresh()}>
        refresh
      </Text>
    </>
  );
};

test('keeps the last bootstrap when a later refresh fails and marks the tree stale', async () => {
  bootstrapAPI
    .mockResolvedValueOnce({
      data: {featureFlags: {enable_new_home: true}, promotions: []},
      stale: false,
    })
    .mockRejectedValueOnce(new Error('Content request timed out. Please try again.'));

  await act(async () => {
    render(
      <AppContentProvider>
        <Probe />
      </AppContentProvider>,
    );
  });

  await waitFor(() => expect(screen.getByTestId('flag')).toHaveTextContent('new-home'));
  expect(screen.getByTestId('stale')).toHaveTextContent('false');

  await act(async () => {
    screen.getByTestId('refresh').props.onPress();
  });

  await waitFor(() => expect(screen.getByTestId('stale')).toHaveTextContent('true'));
  expect(screen.getByTestId('flag')).toHaveTextContent('new-home');
  expect(screen.getByTestId('error')).toHaveTextContent('Content request timed out. Please try again.');
});
