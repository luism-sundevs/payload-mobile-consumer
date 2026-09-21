import {Linking} from 'react-native';

import {posthog} from '../src/config/posthog';
import {
  hrefForCMSLink,
  openContentLink,
} from '../src/components/blocks/contentLinks';

jest.mock('react-native', () => ({
  Linking: {
    canOpenURL: jest.fn(),
    openURL: jest.fn(),
  },
}));

jest.mock('../src/config/posthog', () => ({
  posthog: {
    capture: jest.fn(),
  },
}));

describe('contentLinks', () => {
  const onNavigate = jest.fn();

  const originalConsoleWarn = console.warn;

  beforeEach(() => {
    jest.clearAllMocks();

    console.warn = jest.fn();

    (Linking.canOpenURL as jest.Mock).mockResolvedValue(true);
    (Linking.openURL as jest.Mock).mockResolvedValue(undefined);
  });

  afterEach(() => {
    console.warn = originalConsoleWarn;
  });

  describe('openContentLink', () => {
    it('does nothing when href is undefined', async () => {
      await openContentLink(undefined, onNavigate);

      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('does nothing when href is null', async () => {
      await openContentLink(null, onNavigate);

      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('does nothing when href is empty', async () => {
      await openContentLink('', onNavigate);

      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('does nothing when href contains only spaces', async () => {
      await openContentLink('   ', onNavigate);

      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('trims the href before processing it', async () => {
      await openContentLink('  /menu  ', onNavigate);

      expect(onNavigate).toHaveBeenCalledWith('/menu');
    });

    it('navigates to internal links', async () => {
      await openContentLink('/menu', onNavigate);

      expect(onNavigate).toHaveBeenCalledWith('/menu');
      expect(Linking.canOpenURL).not.toHaveBeenCalled();
      expect(Linking.openURL).not.toHaveBeenCalled();
    });

    it('opens https external links', async () => {
      await openContentLink('https://example.com', onNavigate);

      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'https://example.com',
      );

      expect(Linking.openURL).toHaveBeenCalledWith(
        'https://example.com',
      );

      expect(posthog.capture).toHaveBeenCalledWith(
        'external_link_opened',
        {
          url: 'https://example.com',
        },
      );

      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('opens http external links', async () => {
      await openContentLink('http://example.com', onNavigate);

      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'http://example.com',
      );

      expect(Linking.openURL).toHaveBeenCalledWith(
        'http://example.com',
      );
    });

    it('opens mailto links', async () => {
      await openContentLink(
        'mailto:test@example.com',
        onNavigate,
      );

      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'mailto:test@example.com',
      );

      expect(Linking.openURL).toHaveBeenCalledWith(
        'mailto:test@example.com',
      );
    });

    it('opens tel links', async () => {
      await openContentLink('tel:+573001234567', onNavigate);

      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'tel:+573001234567',
      );

      expect(Linking.openURL).toHaveBeenCalledWith(
        'tel:+573001234567',
      );
    });

    it('accepts uppercase external URL schemes', async () => {
      await openContentLink(
        'HTTPS://example.com',
        onNavigate,
      );

      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'HTTPS://example.com',
      );

      expect(Linking.openURL).toHaveBeenCalledWith(
        'HTTPS://example.com',
      );
    });

    it('does not open unsupported URL schemes', async () => {
      await openContentLink(
        'ftp://example.com',
        onNavigate,
      );

      expect(Linking.canOpenURL).not.toHaveBeenCalled();
      expect(Linking.openURL).not.toHaveBeenCalled();
      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('does not open unsupported relative links', async () => {
      await openContentLink(
        'menu/tacos',
        onNavigate,
      );

      expect(Linking.canOpenURL).not.toHaveBeenCalled();
      expect(Linking.openURL).not.toHaveBeenCalled();
      expect(onNavigate).not.toHaveBeenCalled();
    });

    it('does not open URL when no application can handle it', async () => {
      (Linking.canOpenURL as jest.Mock).mockResolvedValue(false);

      await openContentLink(
        'https://example.com',
        onNavigate,
      );

      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'https://example.com',
      );

      expect(Linking.openURL).not.toHaveBeenCalled();
      expect(posthog.capture).not.toHaveBeenCalled();
    });

    it('handles canOpenURL errors', async () => {
      (Linking.canOpenURL as jest.Mock).mockRejectedValue(
        new Error('Network error'),
      );

      await openContentLink(
        'https://example.com',
        onNavigate,
      );

      expect(Linking.openURL).not.toHaveBeenCalled();
      expect(posthog.capture).not.toHaveBeenCalled();
    });

    it('handles openURL errors', async () => {
      (Linking.openURL as jest.Mock).mockRejectedValue(
        new Error('Unable to open URL'),
      );

      await openContentLink(
        'https://example.com',
        onNavigate,
      );

      expect(posthog.capture).toHaveBeenCalledWith(
        'external_link_opened',
        {
          url: 'https://example.com',
        },
      );
    });

    it('does not navigate when opening an external link', async () => {
      await openContentLink(
        'https://example.com',
        onNavigate,
      );

      expect(onNavigate).not.toHaveBeenCalled();
    });
  });

  describe('hrefForCMSLink', () => {
    it('returns undefined when link is undefined', () => {
      expect(
        hrefForCMSLink(undefined),
      ).toBeUndefined();
    });

    it('returns direct URL for a non-reference link', () => {
      expect(
        hrefForCMSLink({
          type: 'custom',
          url: 'https://example.com',
        } as any),
      ).toBe('https://example.com');
    });

    it('returns undefined when direct URL is missing', () => {
      expect(
        hrefForCMSLink({
          type: 'custom',
        } as any),
      ).toBeUndefined();
    });

    it('returns root path for pages home reference', () => {
      expect(
        hrefForCMSLink({
          type: 'reference',
          reference: {
            relationTo: 'pages',
            value: {
              slug: 'home',
            },
          },
        } as any),
      ).toBe('/');
    });

    it('returns slug path for pages reference', () => {
      expect(
        hrefForCMSLink({
          type: 'reference',
          reference: {
            relationTo: 'pages',
            value: {
              slug: 'about-us',
            },
          },
        } as any),
      ).toBe('/about-us');
    });

    it('returns post path for non-pages reference', () => {
      expect(
        hrefForCMSLink({
          type: 'reference',
          reference: {
            relationTo: 'posts',
            value: {
              slug: 'my-post',
            },
          },
        } as any),
      ).toBe('/posts/my-post');
    });

    it('returns undefined when reference slug is missing', () => {
      expect(
        hrefForCMSLink({
          type: 'reference',
          reference: {
            relationTo: 'pages',
            value: {},
          },
        } as any),
      ).toBeUndefined();
    });

    it('returns undefined when reference value is not an object', () => {
      expect(
        hrefForCMSLink({
          type: 'reference',
          reference: {
            relationTo: 'pages',
            value: 'page-id',
          },
        } as any),
      ).toBeUndefined();
    });

    it('returns direct URL for a custom link', () => {
      expect(
        hrefForCMSLink({
          type: 'custom',
          url: '/contact',
        } as any),
      ).toBe('/contact');
    });
  });
});