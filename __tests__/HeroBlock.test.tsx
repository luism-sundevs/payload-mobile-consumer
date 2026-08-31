import {fireEvent, render, screen} from '@testing-library/react-native';
import React from 'react';

import {HeroBlock} from '../src/components/blocks/HeroBlock';
import type {BlockOf} from '../src/types/content';

const hero = (overrides: Partial<BlockOf<'restaurantHero'>> = {}): BlockOf<'restaurantHero'> => ({
  blockType: 'restaurantHero',
  eyebrow: 'Seasonal fire',
  headline: 'Maize remembers',
  description: 'A neighbourhood kitchen.',
  actions: [
    {label: 'See menu', destination: {path: '/menu'}},
    {label: 'Reserve', href: '/reservas'},
  ],
  image: {id: 'hero-image', alt: 'Blue corn toastada', url: 'https://cdn.example.com/hero.webp'},
  ...overrides,
});

test('renders a CMS hero with accessible name, header, and actions from content rather than payload order', async () => {
  const onNavigate = jest.fn();
  const reversed = hero({
    actions: [
      {label: 'Reserve', href: '/reservas'},
      {label: 'See menu', destination: {path: '/menu'}},
    ],
  });

  await render(<HeroBlock block={reversed} onNavigate={onNavigate} />);

  expect(screen.getByTestId('block-restaurantHero')).toBeOnTheScreen();
  expect(screen.getByRole('header')).toHaveTextContent('Maize remembers');
  expect(screen.getByLabelText('Blue corn toastada')).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('link', {name: 'See menu'}));
  expect(onNavigate).toHaveBeenCalledWith('/menu');
});

test('survives missing optional hero fields and an unavailable image without crashing', async () => {
  await render(
    <HeroBlock
      block={hero({
        eyebrow: undefined,
        description: undefined,
        actions: undefined,
        image: {id: 'missing'},
        mobileImage: undefined,
      })}
      onNavigate={jest.fn()}
    />,
  );

  expect(screen.getByRole('header')).toHaveTextContent('Maize remembers');
  expect(screen.getByTestId('image-placeholder')).toBeOnTheScreen();
});
