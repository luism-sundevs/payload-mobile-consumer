import React from 'react';

import {
  act,
  fireEvent,
  render,
  waitFor,
} from '@testing-library/react-native';

import type {
  ArchiveItem,
  BlockOf,
  Form,
} from '../src/types/content';

import {
  SharedArchiveBlock,
  SharedContentBlock,
  SharedCTABlock,
  SharedFormBlock,
  SharedMediaBlock,
} from '../src/components/blocks/SharedBlocks';

/**
 * ============================================================================
 * MOCKS
 * ============================================================================
 */

jest.mock('../src/components/blocks/contentLinks', () => ({
  __esModule: true,
  hrefForCMSLink: jest.fn(),
  openContentLink: jest.fn(),
}));

jest.mock('../src/api/content', () => ({
  __esModule: true,
  absoluteMediaURL: jest.fn(),
}));

jest.mock('../src/api/forms', () => ({
  __esModule: true,
  submitFormSubmission: jest.fn(),
}));

jest.mock('posthog-react-native', () => ({
  __esModule: true,
  usePostHog: jest.fn(),
}));

jest.mock('../src/components/RemoteImage.tsx', () => {
  const React = require('react');
  const {Text} = require('react-native');

  return {
    __esModule: true,
    RemoteImage: ({
      height,
      media,
    }: {
      height: number;
      media?: {
        url?: string;
        alt?: string;
      } | null;
    }) => (
      <Text>
        {`RemoteImage:${height}:${media?.url || 'none'}`}
      </Text>
    ),
  };
});

jest.mock('../src/components/blocks/RichText', () => {
  const React = require('react');
  const {Text} = require('react-native');

  const extractText = (value: unknown): string => {
    if (typeof value === 'string') {
      return value;
    }

    if (Array.isArray(value)) {
      return value
        .map(item => extractText(item))
        .filter(Boolean)
        .join(' ');
    }

    if (value && typeof value === 'object') {
      const item = value as Record<string, unknown>;

      return (
        extractText(item.text) ||
        extractText(item.children) ||
        extractText(item.value)
      );
    }

    return '';
  };

  return {
    __esModule: true,
    RichText: ({value}: {value: unknown}) => {
      const text = extractText(value);

      return (
        <Text>
          {text || 'RichText'}
        </Text>
      );
    },
  };
});

/**
 * ============================================================================
 * MOCK REFERENCES
 * ============================================================================
 */

const {usePostHog} = jest.requireMock(
  'posthog-react-native',
) as {
  usePostHog: jest.Mock;
};

const {
  hrefForCMSLink,
  openContentLink,
} = jest.requireMock(
  '../src/components/blocks/contentLinks',
) as {
  hrefForCMSLink: jest.Mock;
  openContentLink: jest.Mock;
};

const {absoluteMediaURL} = jest.requireMock(
  '../src/api/content',
) as {
  absoluteMediaURL: jest.Mock;
};

const {submitFormSubmission} = jest.requireMock(
  '../src/api/forms',
) as {
  submitFormSubmission: jest.Mock;
};

/**
 * ============================================================================
 * TEST HELPERS
 * ============================================================================
 */

type TestField = Record<string, any>;

const mockCapture = jest.fn();

const createForm = (
  overrides: Partial<Form> = {},
): Form => ({
  id: 'form-1',
  title: 'Contact Form',
  submitButtonLabel: 'Send',
  confirmationType: 'message',
  confirmationMessage: undefined as any,
  fields: [],
  ...overrides,
});

const createTextField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'text',
  name: 'name',
  label: 'Name',
  defaultValue: '',
  required: false,
  ...overrides,
});

const createEmailField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'email',
  name: 'email',
  label: 'Email',
  defaultValue: '',
  required: false,
  ...overrides,
});

const createNumberField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'number',
  name: 'age',
  label: 'Age',
  defaultValue: '',
  required: false,
  ...overrides,
});

const createTextareaField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'textarea',
  name: 'message',
  label: 'Message',
  defaultValue: '',
  required: false,
  ...overrides,
});

const createCheckboxField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'checkbox',
  name: 'terms',
  label: 'Terms',
  defaultValue: 'false',
  required: false,
  ...overrides,
});

const createSelectField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'select',
  name: 'country',
  label: 'Country',
  defaultValue: '',
  required: false,
  options: [
    {
      label: 'Colombia',
      value: 'co',
    },
    {
      label: 'United States',
      value: 'us',
    },
  ],
  ...overrides,
});

const createMessageField = (
  overrides: TestField = {},
): TestField => ({
  blockType: 'message',
  name: 'message-block',
  message: [],
  ...overrides,
});

const createArchiveItem = (
  overrides: Partial<ArchiveItem> = {},
): ArchiveItem =>
  ({
    id: 'item-1',
    title: 'Archive item',
    slug: 'archive-item',
    excerpt: 'Item excerpt',
    ...overrides,
  }) as ArchiveItem;

/**
 * ============================================================================
 * SETUP
 * ============================================================================
 */

beforeEach(() => {
  jest.clearAllMocks();

  usePostHog.mockReturnValue({
    capture: mockCapture,
  });

  hrefForCMSLink.mockImplementation(
    (link: {url?: string} | undefined) =>
      link?.url,
  );

  openContentLink.mockResolvedValue(undefined);

  absoluteMediaURL.mockImplementation(
    (url?: string) =>
      url
        ? `https://cdn.example.com${url}`
        : undefined,
  );

  submitFormSubmission.mockResolvedValue(undefined);
});

/**
 * ============================================================================
 * SharedCTABlock
 * ============================================================================
 */

describe('SharedCTABlock', () => {
  it('renders rich text content', async () => {
    const block = {
      blockType: 'cta',
      richText: 'Call to action content',
      links: [],
    } as unknown as BlockOf<'cta'>;

    const {getByText} = await render(
      <SharedCTABlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Call to action content'),
    ).toBeTruthy();
  });

  it('renders all CTA links', async () => {
    const block = {
      blockType: 'cta',
      richText: 'CTA',
      links: [
        {
          id: 'link-1',
          link: {
            label: 'Learn more',
            type: 'custom',
            url: '/learn-more',
          },
        },
        {
          id: 'link-2',
          link: {
            label: 'Contact',
            type: 'custom',
            url: '/contact',
          },
        },
      ],
    } as unknown as BlockOf<'cta'>;

    const {getByRole} = await render(
      <SharedCTABlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByRole('link', {
        name: 'Learn more',
      }),
    ).toBeTruthy();

    expect(
      getByRole('link', {
        name: 'Contact',
      }),
    ).toBeTruthy();
  });

  it('uses hrefForCMSLink for CTA links', async () => {
    const block = {
      blockType: 'cta',
      richText: 'CTA',
      links: [
        {
          id: 'link-1',
          link: {
            label: 'Learn more',
            type: 'custom',
            url: '/learn-more',
          },
        },
      ],
    } as unknown as BlockOf<'cta'>;

    await render(
      <SharedCTABlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      hrefForCMSLink,
    ).toHaveBeenCalledWith(
      block.links?.[0].link,
    );
  });

  it('opens the CTA link when pressed', async () => {
    const onNavigate = jest.fn();

    const block = {
      blockType: 'cta',
      richText: 'CTA',
      links: [
        {
          id: 'link-1',
          link: {
            label: 'Learn more',
            type: 'custom',
            url: '/learn-more',
          },
        },
      ],
    } as unknown as BlockOf<'cta'>;

    const {getByRole} = await render(
      <SharedCTABlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      getByRole('link', {
        name: 'Learn more',
      }),
    );

    await waitFor(() => {
      expect(
        openContentLink,
      ).toHaveBeenCalledWith(
        '/learn-more',
        onNavigate,
      );
    });
  });

  it('renders without links', async () => {
    const block = {
      blockType: 'cta',
      richText: 'CTA',
      links: [],
    } as unknown as BlockOf<'cta'>;

    const {queryAllByRole} = await render(
      <SharedCTABlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      queryAllByRole('link'),
    ).toHaveLength(0);
  });
});

/**
 * ============================================================================
 * SharedContentBlock
 * ============================================================================
 */

describe('SharedContentBlock', () => {
  it('renders all columns', async () => {
    const block = {
      blockType: 'content',
      columns: [
        {
          id: 'column-1',
          richText: 'First column',
        },
        {
          id: 'column-2',
          richText: 'Second column',
        },
      ],
    } as unknown as BlockOf<'content'>;

    const {getByText} = await render(
      <SharedContentBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('First column'),
    ).toBeTruthy();

    expect(
      getByText('Second column'),
    ).toBeTruthy();
  });

  it('renders enabled column links', async () => {
    const block = {
      blockType: 'content',
      columns: [
        {
          id: 'column-1',
          richText: 'Content',
          enableLink: true,
          link: {
            label: 'Read more',
            type: 'custom',
            url: '/read-more',
          },
        },
      ],
    } as unknown as BlockOf<'content'>;

    const {getByRole} = await render(
      <SharedContentBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByRole('link', {
        name: 'Read more',
      }),
    ).toBeTruthy();
  });

  it('does not render a link when enableLink is false', async () => {
    const block = {
      blockType: 'content',
      columns: [
        {
          id: 'column-1',
          richText: 'Content',
          enableLink: false,
          link: {
            label: 'Read more',
            type: 'custom',
            url: '/read-more',
          },
        },
      ],
    } as unknown as BlockOf<'content'>;

    const {queryAllByRole} = await render(
      <SharedContentBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      queryAllByRole('link'),
    ).toHaveLength(0);
  });

  it('does not render a link when link is missing', async () => {
    const block = {
      blockType: 'content',
      columns: [
        {
          id: 'column-1',
          richText: 'Content',
          enableLink: true,
        },
      ],
    } as unknown as BlockOf<'content'>;

    const {queryAllByRole} = await render(
      <SharedContentBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      queryAllByRole('link'),
    ).toHaveLength(0);
  });

  it('opens a column link when pressed', async () => {
    const onNavigate = jest.fn();

    const block = {
      blockType: 'content',
      columns: [
        {
          id: 'column-1',
          richText: 'Content',
          enableLink: true,
          link: {
            label: 'Read more',
            type: 'custom',
            url: '/read-more',
          },
        },
      ],
    } as unknown as BlockOf<'content'>;

    const {getByRole} = await render(
      <SharedContentBlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      getByRole('link', {
        name: 'Read more',
      }),
    );

    await waitFor(() => {
      expect(
        openContentLink,
      ).toHaveBeenCalledWith(
        '/read-more',
        onNavigate,
      );
    });
  });
});

/**
 * ============================================================================
 * SharedMediaBlock
 * ============================================================================
 */

describe('SharedMediaBlock', () => {
  it('renders an image for image media', async () => {
    const block = {
      blockType: 'mediaBlock',
      media: {
        url: '/image.jpg',
        mimeType: 'image/jpeg',
        alt: 'Test image',
      },
    } as unknown as BlockOf<'mediaBlock'>;

    const {getByText} = await render(
      <SharedMediaBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText(
        'RemoteImage:340:/image.jpg',
      ),
    ).toBeTruthy();

    expect(
      absoluteMediaURL,
    ).toHaveBeenCalledWith(
      '/image.jpg',
    );
  });

  it('renders a video title for video media', async () => {
    const block = {
      blockType: 'mediaBlock',
      media: {
        url: '/video.mp4',
        mimeType: 'video/mp4',
        alt: 'Product video',
      },
    } as unknown as BlockOf<'mediaBlock'>;

    const {getByText, getByRole} =
      await render(
        <SharedMediaBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    expect(
      getByText('Product video'),
    ).toBeTruthy();

    expect(
      getByRole('link', {
        name: 'Open video',
      }),
    ).toBeTruthy();
  });

  it('uses Video as fallback title', async () => {
    const block = {
      blockType: 'mediaBlock',
      media: {
        url: '/video.mp4',
        mimeType: 'video/mp4',
      },
    } as unknown as BlockOf<'mediaBlock'>;

    const {getByText} = await render(
      <SharedMediaBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Video'),
    ).toBeTruthy();
  });

  it('opens the video URL when pressed', async () => {
    const onNavigate = jest.fn();

    const block = {
      blockType: 'mediaBlock',
      media: {
        url: '/video.mp4',
        mimeType: 'video/mp4',
        alt: 'Video',
      },
    } as unknown as BlockOf<'mediaBlock'>;

    const {getByRole} = await render(
      <SharedMediaBlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      getByRole('link', {
        name: 'Open video',
      }),
    );

    await waitFor(() => {
      expect(
        openContentLink,
      ).toHaveBeenCalledWith(
        'https://cdn.example.com/video.mp4',
        onNavigate,
      );
    });
  });

  it('renders RemoteImage when media is missing', async () => {
    const block = {
      blockType: 'mediaBlock',
      media: undefined,
    } as unknown as BlockOf<'mediaBlock'>;

    const {getByText} = await render(
      <SharedMediaBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText(
        'RemoteImage:340:none',
      ),
    ).toBeTruthy();
  });

  it('renders RemoteImage when media is a string reference', async () => {
    const block = {
      blockType: 'mediaBlock',
      media: 'media-1',
    } as unknown as BlockOf<'mediaBlock'>;

    const {getByText} = await render(
      <SharedMediaBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText(
        'RemoteImage:340:none',
      ),
    ).toBeTruthy();
  });
});

/**
 * ============================================================================
 * SharedArchiveBlock
 * ============================================================================
 */

describe('SharedArchiveBlock', () => {
  it('renders intro content', async () => {
    const block = {
      blockType: 'archive',
      introContent: 'Archive intro',
      posts: [],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Archive intro'),
    ).toBeTruthy();
  });

  it('renders post items', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [
        createArchiveItem({
          id: 'post-1',
          title: 'Post One',
          slug: 'post-one',
        }),
        createArchiveItem({
          id: 'post-2',
          title: 'Post Two',
          slug: 'post-two',
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Post One'),
    ).toBeTruthy();

    expect(
      getByText('Post Two'),
    ).toBeTruthy();
  });

  it('uses excerpt as item copy', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [
        createArchiveItem({
          title: 'Post',
          excerpt: 'Post excerpt',
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Post excerpt'),
    ).toBeTruthy();
  });

  it('falls back to meta description when excerpt is missing', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [
        createArchiveItem({
          excerpt: undefined,
          meta: {
            description: 'Meta description',
          },
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Meta description'),
    ).toBeTruthy();
  });

  it('renders Untitled when title is missing', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [
        createArchiveItem({
          title: '',
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Untitled'),
    ).toBeTruthy();
  });

  it('opens an archive item when it has a slug', async () => {
    const onNavigate = jest.fn();

    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [
        createArchiveItem({
          id: 'post-1',
          title: 'Post One',
          slug: 'post-one',
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByRole} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    fireEvent.press(
      getByRole('link', {
        name: /Post One/,
      }),
    );

    await waitFor(() => {
      expect(
        mockCapture,
      ).toHaveBeenCalledWith(
        'archive_item_tapped',
        {
          item_id: 'post-1',
          item_slug: 'post-one',
          item_title: 'Post One',
        },
      );

      expect(
        openContentLink,
      ).toHaveBeenCalledWith(
        '/posts/post-one',
        onNavigate,
      );
    });
  });

  it('does not create a link for an item without slug', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [
        createArchiveItem({
          slug: undefined,
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {queryAllByRole} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      queryAllByRole('link'),
    ).toHaveLength(0);
  });

  it('uses items when posts are empty', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [],
      items: [
        createArchiveItem({
          title: 'Item source',
          slug: 'item-source',
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Item source'),
    ).toBeTruthy();
  });

  it('uses docs when posts and items are empty', async () => {
    const block = {
      blockType: 'archive',
      introContent: '',
      posts: [],
      items: [],
      docs: [
        createArchiveItem({
          title: 'Document',
          slug: 'document',
        }),
      ],
    } as unknown as BlockOf<'archive'>;

    const {getByText} = await render(
      <SharedArchiveBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Document'),
    ).toBeTruthy();
  });
});

/**
 * ============================================================================
 * SharedFormBlock - rendering
 * ============================================================================
 */

describe('SharedFormBlock - rendering', () => {
  it('renders Form unavailable when form is not an object', async () => {
    const block = {
      blockType: 'formBlock',
      form: 'form-1',
    } as unknown as BlockOf<'formBlock'>;

    const {getByText} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Form unavailable.'),
    ).toBeTruthy();
  });

  it('renders the form title', async () => {
    const form = createForm({
      title: 'Contact Us',
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByText} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Contact Us'),
    ).toBeTruthy();
  });

  it('renders intro when enableIntro is true', async () => {
    const form = createForm();

    const block = {
      blockType: 'formBlock',
      form,
      enableIntro: true,
      introContent: 'Form introduction',
    } as unknown as BlockOf<'formBlock'>;

    const {getByText} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Form introduction'),
    ).toBeTruthy();
  });

  it('does not render intro when enableIntro is false', async () => {
    const form = createForm();

    const block = {
      blockType: 'formBlock',
      form,
      enableIntro: false,
      introContent: 'Form introduction',
    } as unknown as BlockOf<'formBlock'>;

    const {queryAllByText} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      queryAllByText('Form introduction'),
    ).toHaveLength(0);
  });

  it('renders text fields', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'firstName',
          label: 'First name',
        }),
        createTextField({
          name: 'lastName',
          label: 'Last name',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByTestId('form-field-firstName'),
    ).toBeTruthy();

    expect(
      getByTestId('form-field-lastName'),
    ).toBeTruthy();
  });

  it('uses field name when label is missing', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'fullName',
          label: '',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByTestId('form-field-fullName'),
    ).toBeTruthy();
  });

  it('renders email input', async () => {
    const form = createForm({
      fields: [
        createEmailField({
          name: 'email',
          label: 'Email address',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByTestId('form-field-email'),
    ).toBeTruthy();
  });

  it('renders number input', async () => {
    const form = createForm({
      fields: [
        createNumberField({
          name: 'age',
          label: 'Age',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByTestId('form-field-age'),
    ).toBeTruthy();
  });

  it('renders textarea', async () => {
    const form = createForm({
      fields: [
        createTextareaField({
          name: 'message',
          label: 'Message',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByTestId('form-field-message'),
    ).toBeTruthy();
  });

  it('renders checkbox', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Accept terms',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByRole} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByRole('checkbox', {
        name: 'Accept terms',
      }),
    ).toBeTruthy();
  });

  it('renders required indicator for checkbox', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Accept terms',
          required: true,
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByText} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('Accept terms *'),
    ).toBeTruthy();
  });

  it('renders select field', async () => {
    const form = createForm({
      fields: [
        createSelectField({
          name: 'country',
          label: 'Country',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByTestId('form-field-country'),
    ).toBeTruthy();
  });

  it('renders message fields', async () => {
    const form = createForm({
      fields: [
        createMessageField(),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByText} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    expect(
      getByText('RichText'),
    ).toBeTruthy();
  });
});

/**
 * ============================================================================
 * SharedFormBlock - interactions
 * ============================================================================
 */

describe('SharedFormBlock - interactions', () => {
  it('updates a text field', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          label: 'Name',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    const input = getByTestId(
      'form-field-name',
    );

    fireEvent.changeText(
      input,
      'Yoniver',
    );

    await waitFor(() => {
      expect(
        input.props.value,
      ).toBe('Yoniver');
    });
  });

  it('toggles checkbox', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Accept terms',
          defaultValue: 'false',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByRole} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    const checkbox = getByRole(
      'checkbox',
      {
        name: 'Accept terms',
      },
    );

    expect(
      checkbox.props.accessibilityState
        .checked,
    ).toBe(false);

    fireEvent.press(checkbox);

    await waitFor(() => {
      expect(
        checkbox.props.accessibilityState
          .checked,
      ).toBe(true);
    });
  });

  it('renders checked checkbox from default value', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Accept terms',
          defaultValue: 'true',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByRole} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    const checkbox = getByRole(
      'checkbox',
      {
        name: 'Accept terms',
      },
    );

    expect(
      checkbox.props.accessibilityState
        .checked,
    ).toBe(true);
  });

  it('cycles through select options', async () => {
    const form = createForm({
      fields: [
        createSelectField({
          name: 'country',
          label: 'Country',
          defaultValue: 'co',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByText} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    const select = getByTestId(
      'form-field-country',
    );

    expect(
      getByText('Colombia'),
    ).toBeTruthy();

    fireEvent.press(select);

    await waitFor(() => {
      expect(
        getByText('United States'),
      ).toBeTruthy();
    });
  });
});

/**
 * ============================================================================
 * SharedFormBlock - validation
 * ============================================================================
 */

describe('SharedFormBlock - validation', () => {
  it('shows an error when a required text field is empty', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          label: 'Name',
          required: true,
          defaultValue: '',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByRole} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    fireEvent.press(
      getByTestId(
        'form-form-1-submit',
      ),
    );

    await waitFor(() => {
      expect(
        getByRole('alert'),
      ).toHaveTextContent(
        'Complete all required fields.',
      );
    });

    expect(
      submitFormSubmission,
    ).not.toHaveBeenCalled();
  });

  it('shows an error when a required checkbox is false', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Accept terms',
          required: true,
          defaultValue: 'false',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByRole} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    fireEvent.press(
      getByTestId(
        'form-form-1-submit',
      ),
    );

    await waitFor(() => {
      expect(
        getByRole('alert'),
      ).toHaveTextContent(
        'Complete all required fields.',
      );
    });

    expect(
      submitFormSubmission,
    ).not.toHaveBeenCalled();
  });

  it('allows submission when required checkbox is checked', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Accept terms',
          required: true,
          defaultValue: 'true',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByText} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        submitFormSubmission,
      ).toHaveBeenCalledWith(
        'form-1',
        [
          {
            field: 'terms',
            value: true,
          },
        ],
      );
    });

    await waitFor(() => {
      expect(
        getByText(
          'Thank you. Your response was submitted.',
        ),
      ).toBeTruthy();
    });
  });

  it('rejects an invalid email address', async () => {
    const form = createForm({
      fields: [
        createEmailField({
          name: 'email',
          label: 'Email',
          defaultValue: 'invalid-email',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByRole} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    fireEvent.press(
      getByTestId(
        'form-form-1-submit',
      ),
    );

    await waitFor(() => {
      expect(
        getByRole('alert'),
      ).toHaveTextContent(
        'Enter a valid email address.',
      );
    });

    expect(
      submitFormSubmission,
    ).not.toHaveBeenCalled();
  });

  it('accepts a valid email address', async () => {
    const form = createForm({
      fields: [
        createEmailField({
          name: 'email',
          label: 'Email',
          defaultValue:
            'yoniver@example.com',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByText} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        submitFormSubmission,
      ).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(
        getByText(
          'Thank you. Your response was submitted.',
        ),
      ).toBeTruthy();
    });
  });
});

/**
 * ============================================================================
 * SharedFormBlock - submission
 * ============================================================================
 */

describe('SharedFormBlock - submission', () => {
  it('submits text field values', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
        createEmailField({
          name: 'email',
          defaultValue:
            'yoniver@example.com',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        submitFormSubmission,
      ).toHaveBeenCalledWith(
        'form-1',
        [
          {
            field: 'name',
            value: 'Yoniver',
          },
          {
            field: 'email',
            value:
              'yoniver@example.com',
          },
        ],
      );
    });
  });

  it('submits checkbox values as booleans', async () => {
    const form = createForm({
      fields: [
        createCheckboxField({
          name: 'terms',
          label: 'Terms',
          defaultValue: 'true',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        submitFormSubmission,
      ).toHaveBeenCalledWith(
        'form-1',
        [
          {
            field: 'terms',
            value: true,
          },
        ],
      );
    });
  });

  it('ignores message fields during submission', async () => {
    const form = createForm({
      fields: [
        createMessageField(),
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        submitFormSubmission,
      ).toHaveBeenCalledWith(
        'form-1',
        [
          {
            field: 'name',
            value: 'Yoniver',
          },
        ],
      );
    });
  });

  it('captures form_submitted analytics', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        mockCapture,
      ).toHaveBeenCalledWith(
        'form_submitted',
        {
          form_id: 'form-1',
          form_title:
            'Contact Form',
        },
      );
    });
  });

  it('renders the default confirmation after successful submission', async () => {
    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByText} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        getByText(
          'Thank you. Your response was submitted.',
        ),
      ).toBeTruthy();
    });
  });

  it('renders custom confirmation content', async () => {
    const form = createForm({
      confirmationMessage: [
        'Custom confirmation',
      ] as any,
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByText} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        getByText(
          'Custom confirmation',
        ),
      ).toBeTruthy();
    });
  });

  it('redirects after successful submission when confirmation type is redirect', async () => {
    const onNavigate = jest.fn();

    const form = createForm({
      confirmationType: 'redirect',
      redirect: {
        url: '/thank-you',
      },
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={onNavigate}
      />,
    );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        openContentLink,
      ).toHaveBeenCalledWith(
        '/thank-you',
        onNavigate,
      );
    });
  });

  it('shows submitting state while request is pending', async () => {
    let resolveSubmission:
      | (() => void)
      | undefined;

    submitFormSubmission.mockImplementation(
      () =>
        new Promise<void>(resolve => {
          resolveSubmission = resolve;
        }),
    );

    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByText} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    const submitButton = getByTestId(
      'form-form-1-submit',
    );

    await act(async () => {
      fireEvent.press(submitButton);
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        getByText('Submitting...'),
      ).toBeTruthy();

      expect(
        submitButton.props
          .accessibilityState
          ?.disabled,
      ).toBe(true);
    });

    await act(async () => {
      resolveSubmission?.();
      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        getByText(
          'Thank you. Your response was submitted.',
        ),
      ).toBeTruthy();
    });
  });

  it('shows an error when submission fails', async () => {
    submitFormSubmission.mockRejectedValue(
      new Error('Network error'),
    );

    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId, getByRole} =
      await render(
        <SharedFormBlock
          block={block}
          onNavigate={jest.fn()}
        />,
      );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        getByRole('alert'),
      ).toHaveTextContent(
        'Something went wrong. Please try again.',
      );
    });
  });

  it('captures form_submission_failed analytics', async () => {
    submitFormSubmission.mockRejectedValue(
      new Error('Network error'),
    );

    const form = createForm({
      fields: [
        createTextField({
          name: 'name',
          defaultValue: 'Yoniver',
        }),
      ] as any,
    });

    const block = {
      blockType: 'formBlock',
      form,
    } as unknown as BlockOf<'formBlock'>;

    const {getByTestId} = await render(
      <SharedFormBlock
        block={block}
        onNavigate={jest.fn()}
      />,
    );

    await act(async () => {
      fireEvent.press(
        getByTestId(
          'form-form-1-submit',
        ),
      );

      await Promise.resolve();
    });

    await waitFor(() => {
      expect(
        mockCapture,
      ).toHaveBeenCalledWith(
        'form_submission_failed',
        {
          form_id: 'form-1',
          form_title:
            'Contact Form',
        },
      );
    });
  });
});