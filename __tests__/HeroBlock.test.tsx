import React from 'react';
import {fireEvent, render} from '@testing-library/react-native';

import {HeroBlock} from '../src/components/blocks/HeroBlock';
import {openContentLink} from '../src/components/blocks/contentLinks';

const mockCapture = jest.fn();

jest.mock('posthog-react-native', () => ({
  usePostHog: () => ({
    capture: mockCapture,
  }),
}));

jest.mock('../src/components/RemoteImage.tsx', () => {
  const React = require('react');
  const {Text} = require('react-native');

  return {
    __esModule: true,
    RemoteImage: ({height, media}: any) => (
      <Text>
        {`RemoteImage:${height}:${media?.url || media?.id || 'none'}`}
      </Text>
    ),
  };
});

jest.mock('../src/components/blocks/contentLinks', () => ({
  openContentLink: jest.fn(),
}));

const mockOpenContentLink = openContentLink as jest.Mock;

const baseBlock: any = {
  blockType: 'restaurantHero',
  eyebrow: 'Casa Maiz',
  headline: 'Fresh Mexican Food',
  description: 'Authentic Mexican food made fresh every day.',
  image: {
    url: 'https://example.com/desktop.jpg',
  },
  actions: [
    {
      label: 'View Menu',
      href: '/menu',
    },
    {
      label: 'Reserve Table',
      href: '/reservations',
    },
  ],
};

const onNavigate = jest.fn();

const renderHero = async (
  blockOverrides: Record<string, unknown> = {},
) =>
  render(
    <HeroBlock
      block={{
        ...baseBlock,
        ...blockOverrides,
      }}
      onNavigate={onNavigate}
    />,
  );

describe('HeroBlock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the hero content', async () => {
    const {getByText} = await renderHero();

    expect(getByText('Casa Maiz')).toBeTruthy();
    expect(getByText('Fresh Mexican Food')).toBeTruthy();
    expect(
      getByText('Authentic Mexican food made fresh every day.'),
    ).toBeTruthy();
  });

  it('renders the headline with header accessibility role', async () => {
    const {getByRole} = await renderHero();

    expect(
      getByRole('header', {
        name: 'Fresh Mexican Food',
      }),
    ).toBeTruthy();
  });

  it('renders CTA actions as accessible links', async () => {
    const {getAllByRole, getByRole} = await renderHero();

    expect(getAllByRole('link')).toHaveLength(2);

    expect(
      getByRole('link', {
        name: 'View Menu',
      }),
    ).toBeTruthy();

    expect(
      getByRole('link', {
        name: 'Reserve Table',
      }),
    ).toBeTruthy();
  });

  it('renders without actions', async () => {
    const {getByText, queryByRole} = await renderHero({
      actions: [],
    });

    expect(getByText('Fresh Mexican Food')).toBeTruthy();
    expect(queryByRole('link')).toBeNull();
  });

  it('renders multiple CTA actions', async () => {
    const {getAllByRole} = await renderHero({
      actions: [
        {
          label: 'View Menu',
          href: '/menu',
        },
        {
          label: 'Reserve Table',
          href: '/reservations',
        },
        {
          label: 'Contact Us',
          href: 'tel:+123456789',
        },
      ],
    });

    expect(getAllByRole('link')).toHaveLength(3);
  });

  it('tracks CTA interaction with PostHog', async () => {
    const {getByRole} = await renderHero();

    fireEvent.press(
      getByRole('link', {
        name: 'View Menu',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('hero_cta_tapped', {
      label: 'View Menu',
      destination: '/menu',
      headline: 'Fresh Mexican Food',
    });
  });

  it('opens CTA destination through openContentLink', async () => {
    const {getByRole} = await renderHero();

    fireEvent.press(
      getByRole('link', {
        name: 'View Menu',
      }),
    );

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      '/menu',
      onNavigate,
    );
  });

  it('uses destination.path when available', async () => {
    const {getByRole} = await renderHero({
      actions: [
        {
          label: 'View Menu',
          href: 'https://example.com/menu',
          destination: {
            path: '/menu',
          },
        },
      ],
    });

    fireEvent.press(
      getByRole('link', {
        name: 'View Menu',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('hero_cta_tapped', {
      label: 'View Menu',
      destination: '/menu',
      headline: 'Fresh Mexican Food',
    });

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      '/menu',
      onNavigate,
    );
  });

  it('falls back to href when destination.path is not available', async () => {
    const {getByRole} = await renderHero({
      actions: [
        {
          label: 'View Menu',
          href: 'https://example.com/menu',
          destination: {},
        },
      ],
    });

    fireEvent.press(
      getByRole('link', {
        name: 'View Menu',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('hero_cta_tapped', {
      label: 'View Menu',
      destination: 'https://example.com/menu',
      headline: 'Fresh Mexican Food',
    });

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      'https://example.com/menu',
      onNavigate,
    );
  });

  it('tracks null destination when CTA has no destination', async () => {
    const {getByRole} = await renderHero({
      actions: [
        {
          label: 'Learn More',
        },
      ],
    });

    fireEvent.press(
      getByRole('link', {
        name: 'Learn More',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('hero_cta_tapped', {
      label: 'Learn More',
      destination: null,
      headline: 'Fresh Mexican Food',
    });

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      undefined,
      onNavigate,
    );
  });

  it('tracks null headline when headline is missing', async () => {
    const {getByRole} = await renderHero({
      headline: undefined,
      actions: [
        {
          label: 'Menu',
          href: '/menu',
        },
      ],
    });

    fireEvent.press(
      getByRole('link', {
        name: 'Menu',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('hero_cta_tapped', {
      label: 'Menu',
      destination: '/menu',
      headline: null,
    });

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      '/menu',
      onNavigate,
    );
  });

  it('uses mobileImage when available', async () => {
    const {getByText} = await renderHero({
      mobileImage: {
        url: 'https://example.com/mobile.jpg',
      },
    });

    expect(
      getByText(
        'RemoteImage:300:https://example.com/mobile.jpg',
      ),
    ).toBeTruthy();
  });

  it('falls back to the main image when mobileImage is unavailable', async () => {
    const {getByText} = await renderHero({
      mobileImage: undefined,
    });

    expect(
      getByText(
        'RemoteImage:300:https://example.com/desktop.jpg',
      ),
    ).toBeTruthy();
  });
});