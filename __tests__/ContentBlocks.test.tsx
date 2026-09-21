import React from 'react';
import {
  fireEvent,
  render,
} from '@testing-library/react-native';

import {
  CTABlock,
  ImageBlock,
  TextBlock,
} from '../src/components/blocks/ContentBlocks';

import type {BlockOf} from '../src/types/content';

jest.mock('posthog-react-native', () => ({
  usePostHog: jest.fn(),
}));

jest.mock('../src/components/RemoteImage', () => {
  const React = require('react');
  const {View} = require('react-native');

  return {
    RemoteImage: ({
      height,
      media,
    }: {
      height: number;
      media: unknown;
    }) => (
      <View
        testID="remote-image"
        height={height}
        media={media}
      />
    ),
  };
});

jest.mock('../src/components/blocks/contentLinks', () => ({
  openContentLink: jest.fn(),
}));

const {usePostHog} = jest.requireMock(
  'posthog-react-native',
) as {
  usePostHog: jest.Mock;
};

const {openContentLink} = jest.requireMock(
  '../src/components/blocks/contentLinks',
) as {
  openContentLink: jest.Mock;
};

const createTextBlock = (
  overrides: Partial<BlockOf<'textBlock'>> = {},
): BlockOf<'textBlock'> => ({
  blockType: 'textBlock',
  eyebrow: 'Our Restaurant',
  heading: 'Welcome to our restaurant',
  body: 'Enjoy our food and hospitality.',
  ...overrides,
});

const createImageBlock = (
  overrides: Partial<BlockOf<'imageBlock'>> = {},
): BlockOf<'imageBlock'> => ({
  blockType: 'imageBlock',
  image: {
    id: 'desktop-image-1',
    url: 'https://example.com/desktop.jpg',
    alt: 'Restaurant interior',
  },
  mobileImage: undefined,
  caption: 'Our restaurant',
  ...overrides,
});

const createCTABlock = (
  overrides: Partial<BlockOf<'restaurantCTA'>> = {},
): BlockOf<'restaurantCTA'> => ({
  blockType: 'restaurantCTA',
  headline: 'Book your table',
  description: 'Reserve your table and enjoy the experience.',
  label: 'Reserve now',
  destination: {
    path: '/reservations',
  },
  href: undefined,
  ...overrides,
});

describe('TextBlock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the eyebrow', async () => {
    const rendered = await render(
      <TextBlock block={createTextBlock()} />,
    );

    expect(
      rendered.getByText('Our Restaurant'),
    ).toBeTruthy();
  });

  it('renders the heading', async () => {
    const rendered = await render(
      <TextBlock block={createTextBlock()} />,
    );

    expect(
      rendered.getByText('Welcome to our restaurant'),
    ).toBeTruthy();
  });

  it('renders the body', async () => {
    const rendered = await render(
      <TextBlock block={createTextBlock()} />,
    );

    expect(
      rendered.getByText(
        'Enjoy our food and hospitality.',
      ),
    ).toBeTruthy();
  });

  it('renders the heading with header accessibility role', async () => {
    const rendered = await render(
      <TextBlock block={createTextBlock()} />,
    );

    expect(
      rendered.getByRole('header', {
        name: 'Welcome to our restaurant',
      }),
    ).toBeTruthy();
  });

  it('renders empty values without crashing', async () => {
    const rendered = await render(
      <TextBlock
        block={createTextBlock({
          eyebrow: '',
          heading: '',
          body: '',
        })}
      />,
    );

    expect(rendered.toJSON()).toBeTruthy();
  });
});

describe('ImageBlock', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the image using the desktop image', async () => {
    const image = {
      id: 'desktop-image-test',
      url: 'https://example.com/desktop.jpg',
      alt: 'Desktop image',
    };

    const rendered = await render(
      <ImageBlock
        block={createImageBlock({
          image,
        })}
      />,
    );

    const remoteImage =
      rendered.getByTestId('remote-image');

    expect(remoteImage.props.height).toBe(340);
    expect(remoteImage.props.media).toBe(image);
  });

  it('uses mobileImage when it is available', async () => {
    const desktopImage = {
      id: 'desktop-image-test',
      url: 'https://example.com/desktop.jpg',
      alt: 'Desktop image',
    };

    const mobileImage = {
      id: 'mobile-image-test',
      url: 'https://example.com/mobile.jpg',
      alt: 'Mobile image',
    };

    const rendered = await render(
      <ImageBlock
        block={createImageBlock({
          image: desktopImage,
          mobileImage,
        })}
      />,
    );

    expect(
      rendered.getByTestId('remote-image').props.media,
    ).toBe(mobileImage);
  });

  it('falls back to the desktop image when mobileImage is missing', async () => {
    const desktopImage = {
      id: 'desktop-image-test',
      url: 'https://example.com/desktop.jpg',
      alt: 'Desktop image',
    };

    const rendered = await render(
      <ImageBlock
        block={createImageBlock({
          image: desktopImage,
          mobileImage: undefined,
        })}
      />,
    );

    expect(
      rendered.getByTestId('remote-image').props.media,
    ).toBe(desktopImage);
  });

  it('renders the caption when provided', async () => {
    const rendered = await render(
      <ImageBlock
        block={createImageBlock({
          caption: 'Featured restaurant',
        })}
      />,
    );

    expect(
      rendered.getByText('Featured restaurant'),
    ).toBeTruthy();
  });

  it('does not render a caption when it is missing', async () => {
    const rendered = await render(
      <ImageBlock
        block={createImageBlock({
          caption: undefined,
        })}
      />,
    );

    expect(
      rendered.queryByText('Our restaurant'),
    ).toBeNull();
  });

  it('does not render a caption when it is empty', async () => {
    const rendered = await render(
      <ImageBlock
        block={createImageBlock({
          caption: '',
        })}
      />,
    );

    expect(
      rendered.queryByText('Our restaurant'),
    ).toBeNull();
  });

  it('passes the expected image height to RemoteImage', async () => {
    const rendered = await render(
      <ImageBlock block={createImageBlock()} />,
    );

    expect(
      rendered.getByTestId('remote-image').props.height,
    ).toBe(340);
  });
});

describe('CTABlock', () => {
  const capture = jest.fn();
  const onNavigate = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    usePostHog.mockReturnValue({
      capture,
    });
  });

  it('renders the headline', async () => {
    const rendered = await render(
      <CTABlock
        block={createCTABlock()}
        onNavigate={onNavigate}
      />,
    );

    expect(
      rendered.getByText('Book your table'),
    ).toBeTruthy();
  });

  it('renders the description', async () => {
    const rendered = await render(
      <CTABlock
        block={createCTABlock()}
        onNavigate={onNavigate}
      />,
    );

    expect(
      rendered.getByText(
        'Reserve your table and enjoy the experience.',
      ),
    ).toBeTruthy();
  });

  it('renders the CTA label when provided', async () => {
    const rendered = await render(
      <CTABlock
        block={createCTABlock()}
        onNavigate={onNavigate}
      />,
    );

    expect(
      rendered.getByText('Reserve now'),
    ).toBeTruthy();
  });

  it('does not render the CTA button when label is missing', async () => {
    const rendered = await render(
      <CTABlock
        block={createCTABlock({
          label: undefined,
        })}
        onNavigate={onNavigate}
      />,
    );

    expect(
      rendered.queryByRole('link'),
    ).toBeNull();
  });

  it('renders the CTA with link accessibility role', async () => {
    const rendered = await render(
      <CTABlock
        block={createCTABlock()}
        onNavigate={onNavigate}
      />,
    );

    expect(
      rendered.getByRole('link', {
        name: 'Reserve now',
      }),
    ).toBeTruthy();
  });

  it('opens the destination path when the CTA is pressed', async () => {
    const block = createCTABlock({
      destination: {
        path: '/reservations',
      },
    });

    const rendered = await render(
      <CTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      rendered.getByRole('link', {
        name: 'Reserve now',
      }),
    );

    expect(openContentLink).toHaveBeenCalledWith(
      '/reservations',
      onNavigate,
    );
  });

  it('uses href when destination path is missing', async () => {
    const block = createCTABlock({
      destination: undefined,
      href: 'https://example.com/reservations',
    });

    const rendered = await render(
      <CTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      rendered.getByRole('link', {
        name: 'Reserve now',
      }),
    );

    expect(openContentLink).toHaveBeenCalledWith(
      'https://example.com/reservations',
      onNavigate,
    );
  });

  it('prefers destination path over href', async () => {
    const block = createCTABlock({
      destination: {
        path: '/destination',
      },
      href: '/fallback',
    });

    const rendered = await render(
      <CTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      rendered.getByRole('link', {
        name: 'Reserve now',
      }),
    );

    expect(openContentLink).toHaveBeenCalledWith(
      '/destination',
      onNavigate,
    );
  });

  it('captures cta_tapped analytics when pressed', async () => {
    const block = createCTABlock();

    const rendered = await render(
      <CTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      rendered.getByRole('link', {
        name: 'Reserve now',
      }),
    );

    expect(capture).toHaveBeenCalledWith(
      'cta_tapped',
      {
        label: 'Reserve now',
        destination: '/reservations',
        headline: 'Book your table',
      },
    );
  });

  it('captures null values for optional analytics fields', async () => {
    const block = createCTABlock({
      label: 'Reserve',
      headline: '',
      destination: undefined,
      href: undefined,
    });

    const rendered = await render(
      <CTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      rendered.getByRole('link', {
        name: 'Reserve',
      }),
    );

    expect(capture).toHaveBeenCalledWith(
      'cta_tapped',
      {
        label: 'Reserve',
        destination: null,
        headline: '',
      },
    );
  });

  it('does not open a link when there is no CTA label', async () => {
    const block = createCTABlock({
      label: undefined,
      destination: {
        path: '/reservations',
      },
    });

    await render(
      <CTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    expect(openContentLink).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
  });
});