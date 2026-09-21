import React from 'react';
import {fireEvent, render} from '@testing-library/react-native';

import {PromoRailBlock} from '../src/components/blocks/PromoRailBlock';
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

const onNavigate = jest.fn();

const basePromotion = {
  id: 'promo-1',
  eyebrow: 'Special Offer',
  title: 'Taco Tuesday',
  description: 'Enjoy our tacos every Tuesday.',
  desktopImage: {
    url: 'https://example.com/desktop.jpg',
  },
  mobileImage: {
    url: 'https://example.com/mobile.jpg',
  },
  cta: {
    label: 'View Offer',
    destination: {
      path: '/offers/taco-tuesday',
    },
  },
};

const baseBlock: any = {
  blockType: 'promoRail',
  title: 'Featured Promotions',
  promotions: [basePromotion],
};

const renderPromoRail = async (
  blockOverrides: Record<string, unknown> = {},
) =>
  render(
    <PromoRailBlock
      block={{
        ...baseBlock,
        ...blockOverrides,
      }}
      onNavigate={onNavigate}
    />,
  );

describe('PromoRailBlock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the promotion rail content', async () => {
    const {getByText} = await renderPromoRail();

    expect(getByText('Featured Promotions')).toBeTruthy();
    expect(getByText('Special Offer')).toBeTruthy();
    expect(getByText('Taco Tuesday')).toBeTruthy();
    expect(
      getByText('Enjoy our tacos every Tuesday.'),
    ).toBeTruthy();
  });

  it('renders the rail and promotion headers with accessibility role', async () => {
    const {getAllByRole} = await renderPromoRail();

    expect(getAllByRole('header')).toHaveLength(2);
  });

  it('renders without promotions', async () => {
    const {getByText, queryByRole} = await renderPromoRail({
      promotions: [],
    });

    expect(getByText('Featured Promotions')).toBeTruthy();
    expect(queryByRole('link')).toBeNull();
  });

  it('renders multiple promotions', async () => {
    const {getByText, getAllByRole} = await renderPromoRail({
      promotions: [
        basePromotion,
        {
          id: 'promo-2',
          eyebrow: 'New',
          title: 'Burrito Special',
          description: 'Try our new burrito.',
          desktopImage: {
            url: 'https://example.com/burrito.jpg',
          },
          cta: {
            label: 'Discover',
            destination: {
              path: '/offers/burrito',
            },
          },
        },
      ],
    });

    expect(getByText('Taco Tuesday')).toBeTruthy();
    expect(getByText('Burrito Special')).toBeTruthy();
    expect(getAllByRole('link')).toHaveLength(2);
  });

  it('uses mobileImage when available', async () => {
    const {getByText} = await renderPromoRail();

    expect(
      getByText(
        'RemoteImage:190:https://example.com/mobile.jpg',
      ),
    ).toBeTruthy();
  });

  it('falls back to desktopImage when mobileImage is unavailable', async () => {
    const {getByText} = await renderPromoRail({
      promotions: [
        {
          ...basePromotion,
          mobileImage: undefined,
        },
      ],
    });

    expect(
      getByText(
        'RemoteImage:190:https://example.com/desktop.jpg',
      ),
    ).toBeTruthy();
  });

  it('renders CTA as an accessible link when destination exists', async () => {
    const {getByRole} = await renderPromoRail();

    expect(
      getByRole('link', {
        name: 'View Offer',
      }),
    ).toBeTruthy();
  });

  it('tracks and opens the promotion CTA', async () => {
    const {getByRole} = await renderPromoRail();

    fireEvent.press(
      getByRole('link', {
        name: 'View Offer',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('promo_cta_tapped', {
      promo_id: 'promo-1',
      promo_title: 'Taco Tuesday',
      cta_label: 'View Offer',
      destination: '/offers/taco-tuesday',
      rail_title: 'Featured Promotions',
    });

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      '/offers/taco-tuesday',
      onNavigate,
    );
  });

  it('does not render a CTA when destination is missing', async () => {
    const {getByText, queryByRole} = await renderPromoRail({
      promotions: [
        {
          ...basePromotion,
          cta: {
            label: 'View Offer',
          },
        },
      ],
    });

    expect(getByText('Taco Tuesday')).toBeTruthy();
    expect(queryByRole('link')).toBeNull();
    expect(mockCapture).not.toHaveBeenCalled();
    expect(mockOpenContentLink).not.toHaveBeenCalled();
  });

  it('does not render a CTA when cta is missing', async () => {
    const {getByText, queryByRole} = await renderPromoRail({
      promotions: [
        {
          ...basePromotion,
          cta: undefined,
        },
      ],
    });

    expect(getByText('Taco Tuesday')).toBeTruthy();
    expect(queryByRole('link')).toBeNull();
  });

  it('uses the default CTA label when label is empty', async () => {
    const {getByRole} = await renderPromoRail({
      promotions: [
        {
          ...basePromotion,
          cta: {
            label: '',
            destination: {
              path: '/offers/taco-tuesday',
            },
          },
        },
      ],
    });

    expect(
      getByRole('link', {
        name: 'Learn more',
      }),
    ).toBeTruthy();
  });

  it('tracks the default CTA label when label is empty', async () => {
    const {getByRole} = await renderPromoRail({
      promotions: [
        {
          ...basePromotion,
          cta: {
            label: '',
            destination: {
              path: '/offers/taco-tuesday',
            },
          },
        },
      ],
    });

    fireEvent.press(
      getByRole('link', {
        name: 'Learn more',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('promo_cta_tapped', {
      promo_id: 'promo-1',
      promo_title: 'Taco Tuesday',
      cta_label: 'Learn more',
      destination: '/offers/taco-tuesday',
      rail_title: 'Featured Promotions',
    });

    expect(mockOpenContentLink).toHaveBeenCalledWith(
      '/offers/taco-tuesday',
      onNavigate,
    );
  });

  it('tracks null rail title when title is missing', async () => {
    const {getByRole} = await renderPromoRail({
      title: undefined,
    });

    fireEvent.press(
      getByRole('link', {
        name: 'View Offer',
      }),
    );

    expect(mockCapture).toHaveBeenCalledWith('promo_cta_tapped', {
      promo_id: 'promo-1',
      promo_title: 'Taco Tuesday',
      cta_label: 'View Offer',
      destination: '/offers/taco-tuesday',
      rail_title: null,
    });
  });

  it('handles missing promotion title and description', async () => {
    const {getByRole} = await renderPromoRail({
      promotions: [
        {
          ...basePromotion,
          title: undefined,
          description: undefined,
        },
      ],
    });

    expect(
      getByRole('link', {
        name: 'View Offer',
      }),
    ).toBeTruthy();
  });
});