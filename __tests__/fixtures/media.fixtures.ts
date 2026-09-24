/**
 * Media & URLs Fixtures
 *
 * Test data for media URL resolution, encoding, and edge cases.
 * Used by E2 (media URL validation) and F1–F3 (cache/offline) tests.
 */

/**
 * Valid media URLs (absolute)
 */
export const validAbsoluteUrls = {
  imageAbsolute: 'https://cms.example.com/media/image.jpg',
  imageWebp: 'https://cms.example.com/media/image.webp',
  imagePng: 'https://cms.example.com/media/image.png',
  videoMp4: 'https://cms.example.com/media/video.mp4',
  svgIcon: 'https://cms.example.com/media/icon.svg',
  pdfdoc: 'https://cms.example.com/media/document.pdf',
};

/**
 * Valid media URLs (relative)
 */
export const validRelativeUrls = {
  imageRelative: '/media/image.jpg',
  imageRelativeDot: './media/image.jpg',
  imageRelativeUp: '../media/image.jpg',
  pathDeep: '/assets/img/restaurant/hero.webp',
};

/**
 * Valid media URLs (filename only - base resolution needed)
 */
export const validFilenames = {
  imageFile: 'hero.jpg',
  imageFileWebp: 'menu.webp',
  logoFile: 'logo.png',
  videoFile: 'promo.mp4',
};

/**
 * Media URLs with special characters (encoding tests)
 */
export const urlsWithSpecialChars = {
  spaceInName: 'https://cms.example.com/media/my image.jpg',
  ampersand: 'https://cms.example.com/media/photo&print.jpg',
  percentEncoded: 'https://cms.example.com/media/photo%20print.jpg',
  queryParams: 'https://cms.example.com/media/image.jpg?w=800&h=600',
  fragment: 'https://cms.example.com/media/image.jpg#section',
  accentedChars: 'https://cms.example.com/media/café_menu.pdf',
  unicode: 'https://cms.example.com/media/🍽️-menu.jpg',
};

/**
 * Invalid media URLs
 */
export const invalidUrls = {
  malformed: 'htp://not-a-url',
  empty: '',
  whitespace: '   ',
  notUrl: 'this is not a url',
  relativeDouble: '../../../../../../etc/passwd', // Path traversal attempt
  // eslint-disable-next-line no-script-url
  javascript: 'javascript:alert("xss")',
  dataUri: 'data:text/html,<script>alert("xss")</script>',
  fileProtocol: 'file:///etc/passwd',
};

/**
 * URLs that might be 404 or unavailable
 */
export const unavailableUrls = {
  notFound: 'https://cms.example.com/media/does-not-exist.jpg',
  deleted: 'https://cms.example.com/media/deleted-image.jpg',
  moved: 'https://cms.example.com/media/moved.jpg', // Would 301 redirect
  forbidden: 'https://cms.example.com/private/restricted.jpg',
};

/**
 * Real-world CMS media URLs
 */
export const realWorldMediaUrls = {
  restaurantHero: 'https://cdn.casamaiz.example.com/images/hero-home.webp',
  menuHero: 'https://cdn.casamaiz.example.com/images/menu-header.jpg',
  foodPhoto: 'https://cdn.casamaiz.example.com/images/dishes/tacos-al-pastor.jpg',
  ingredientIcon: 'https://cdn.casamaiz.example.com/icons/chili-pepper.svg',
  logo: 'https://cdn.casamaiz.example.com/branding/logo.png',
  banner: 'https://cdn.casamaiz.example.com/promotions/happy-hour.jpg',
  thumbnail: 'https://cdn.casamaiz.example.com/thumbnails/small-dish.jpg',
  promotionVideo: 'https://cdn.casamaiz.example.com/videos/promo-30s.mp4',
};

/**
 * Media with responsive variants (srcset-like)
 */
export const responsiveMedia = {
  standardRes: 'https://cdn.casamaiz.example.com/images/dish.jpg',
  highRes: 'https://cdn.casamaiz.example.com/images/dish@2x.jpg',
  thumbRes: 'https://cdn.casamaiz.example.com/images/dish-thumb.jpg',
  webpAlternative: 'https://cdn.casamaiz.example.com/images/dish.webp',
};

/**
 * Factory: Create a valid absolute URL
 */
export function createAbsoluteUrl(
  host: string = 'https://cdn.casamaiz.example.com',
  path: string = '/images/image.jpg'
): string {
  return `${host}${path}`;
}

/**
 * Factory: Create a valid relative URL
 */
export function createRelativeUrl(
  path: string = '/images/image.jpg'
): string {
  return path;
}

/**
 * Factory: Create a URL with query parameters
 */
export function createUrlWithParams(
  baseUrl: string = 'https://cdn.casamaiz.example.com/images/image.jpg',
  params: Record<string, string | number> = {}
): string {
  const url = new URL(baseUrl);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, String(value));
  });
  return url.toString();
}

/**
 * Factory: Create encoded URL (simulate CMS encoding)
 */
export function createEncodedUrl(
  path: string = '/media/my image.jpg'
): string {
  return encodeURI(`https://cms.example.com${path}`);
}

/**
 * Batch: Common image formats
 */
export const imageFormats = {
  jpg: 'https://cdn.example.com/image.jpg',
  jpeg: 'https://cdn.example.com/image.jpeg',
  png: 'https://cdn.example.com/image.png',
  webp: 'https://cdn.example.com/image.webp',
  gif: 'https://cdn.example.com/image.gif',
  svg: 'https://cdn.example.com/image.svg',
};

/**
 * Batch: Media fallback scenarios
 */
export const fallbackScenarios = {
  primaryUrl: 'https://cdn.example.com/primary.jpg',
  fallbackUrl: 'https://cdn.example.com/fallback.jpg',
  defaultImage: 'https://cdn.example.com/placeholder.jpg',
  brokenImage: 'https://cdn.example.com/broken.jpg',
  corruptImage: 'https://cdn.example.com/corrupt.jpg',
};

/**
 * Cache metadata for F1/F3 tests
 */
export const mediaCacheMetadata = {
  fresh: {
    url: 'https://cdn.example.com/image.jpg',
    cachedAt: new Date(Date.now() - 60000).toISOString(), // 1 min ago
    expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour from now
  },

  stale: {
    url: 'https://cdn.example.com/image.jpg',
    cachedAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    expiresAt: new Date(Date.now() - 3600).toISOString(), // 1 hour ago
  },

  expiringSoon: {
    url: 'https://cdn.example.com/image.jpg',
    cachedAt: new Date(Date.now() - 3540000).toISOString(), // 59 minutes ago
    expiresAt: new Date(Date.now() + 60000).toISOString(), // 1 minute from now
  },

  neverExpires: {
    url: 'https://cdn.example.com/static/logo.png',
    cachedAt: new Date(Date.now() - 2592000000).toISOString(), // 30 days ago
    expiresAt: new Date(Date.now() + 315360000000).toISOString(), // 10 years from now
  },
};
