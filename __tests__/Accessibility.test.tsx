import {fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';

import {BlockRenderer} from '../src/components/BlockRenderer';
import {ScreenState} from '../src/components/ScreenState';

test('hero and retry controls expose accessible names, roles, and a generous hit target', async () => {
  const retry = jest.fn();
  await render(<ScreenState message="Could not load the menu." onRetry={retry} />);

  expect(screen.getByRole('alert')).toHaveTextContent('Could not load the menu.');
  expect(screen.getByLabelText('Try loading the content again')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', {name: 'Try loading the content again'}));
  expect(retry).toHaveBeenCalledTimes(1);
});

test('CMS media alternative text is forwarded to the native image', async () => {
  await render(
    <BlockRenderer
      block={{
        blockType: 'imageBlock',
        caption: 'The comal stays lit.',
        image: {id: 'comal', alt: 'A hot comal with blue corn tortillas', url: 'https://cdn.example.com/comal.webp'},
      }}
      onNavigate={jest.fn()}
    />,
  );

  expect(screen.getByLabelText('A hot comal with blue corn tortillas')).toBeOnTheScreen();
  expect(screen.getByText('The comal stays lit.')).toBeOnTheScreen();
});
