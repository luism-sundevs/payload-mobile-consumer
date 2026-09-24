/**
 * Block Type Fixtures
 *
 * Test data for block rendering, component composition, and forward compatibility.
 * These fixtures are used by RNTL tests to ensure graceful handling of dynamic content.
 */

import { Block } from '../../src/domain/block-registry';

/**
 * Valid blocks for standard rendering tests
 */
export const validBlocks = {
  textBlock: {
    blockType: 'textBlock',
    contractVersion: '1.1',
    content: 'Welcome to Casa Maiz',
    title: 'Header',
  } as Block,

  restaurantHero: {
    blockType: 'restaurantHero',
    contractVersion: '1.1',
    image: 'https://example.com/hero.jpg',
    title: 'Casa Maiz Restaurant',
    subtitle: 'Authentic Mexican Cuisine',
  } as Block,

  carousel: {
    blockType: 'carousel',
    contractVersion: '1.1',
    items: [
      {
        id: 'item-1',
        title: 'Tacos',
        image: 'https://example.com/tacos.jpg',
      },
      {
        id: 'item-2',
        title: 'Enchiladas',
        image: 'https://example.com/enchiladas.jpg',
      },
    ],
  } as Block,

  cardGrid: {
    blockType: 'cardGrid',
    contractVersion: '1.1',
    cards: [
      { id: 'card-1', title: 'Breakfast' },
      { id: 'card-2', title: 'Lunch' },
      { id: 'card-3', title: 'Dinner' },
    ],
  } as Block,

  cta: {
    blockType: 'cta',
    contractVersion: '1.1',
    label: 'Order Now',
    destination: {
      key: 'checkout',
      path: '/checkout',
      supportedPlatforms: ['ios', 'android'],
    },
  } as Block,

  imageBlock: {
    blockType: 'imageBlock',
    contractVersion: '1.1',
    image: 'https://example.com/feature.jpg',
    alt: 'Feature image',
  } as Block,
};

/**
 * Blocks with minimal fields (optional fields omitted)
 */
export const minimalBlocks = {
  textBlockMinimal: {
    blockType: 'textBlock',
    contractVersion: '1.1',
    // content, title omitted
  } as Block,

  carouselEmpty: {
    blockType: 'carousel',
    contractVersion: '1.1',
    items: [], // Empty array (E1 risk)
  } as Block,

  cardGridEmpty: {
    blockType: 'cardGrid',
    contractVersion: '1.1',
    cards: [], // Empty array
  } as Block,
};

/**
 * Blocks with null optional fields
 */
export const blocksWithNulls = {
  nullFields: {
    blockType: 'textBlock',
    contractVersion: '1.1',
    content: null,
    title: null,
    metadata: null,
  } as Block,

  nullMetadata: {
    blockType: 'carousel',
    contractVersion: '1.1',
    items: [{ id: 'item-1', title: 'Item 1' }],
    metadata: null,
  } as Block,
};

/**
 * Blocks with forward-compatible extra fields (A3 risk)
 */
export const forwardCompatibleBlocks = {
  withFutureField: {
    blockType: 'textBlock',
    contractVersion: '1.1',
    content: 'Hello',
    futureField: 'future value',
    futureObject: { nested: 'data' },
  } as Block,

  withMultipleExtras: {
    blockType: 'carousel',
    contractVersion: '1.1',
    items: [],
    featureV2: true,
    analyticsTag: 'carousel-promo',
    experimentId: 'exp-123',
  } as Block,
};

/**
 * Invalid blocks (for negative tests)
 */
export const invalidBlocks = {
  missingBlockType: {
    contractVersion: '1.1',
    content: 'Text',
  },

  missingContractVersion: {
    blockType: 'textBlock',
    content: 'Text',
  },

  wrongContractVersion: {
    blockType: 'textBlock',
    contractVersion: '1.0', // Should be 1.1
    content: 'Text',
  },

  nullBlock: null,

  undefinedBlock: undefined,

  emptyObject: {},

  stringBlock: 'not a block',

  numberBlock: 42,
};

/**
 * Unknown block types (C1 risk)
 */
export const unknownBlocks = {
  futureBlock: {
    blockType: 'futureFeatureBlock',
    contractVersion: '1.1',
    unknownData: 'some data',
  } as Block,

  customBlock: {
    blockType: 'customBlock',
    contractVersion: '1.1',
  } as Block,

  experimentalBlock: {
    blockType: 'experimentalCarousel',
    contractVersion: '1.1',
    items: [],
  } as Block,
};

/**
 * Blocks representing actual CMS payloads
 */
export const realWorldBlocks = {
  homeHero: {
    blockType: 'restaurantHero',
    contractVersion: '1.1',
    image: 'https://cms.example.com/media/hero-home.webp',
    title: 'Casa Maiz',
    subtitle: 'Authentic Mexican Restaurant',
    cta: {
      label: 'Reserve a Table',
      destination: {
        key: 'reservations',
        path: '/reservations',
        supportedPlatforms: ['ios', 'android'],
      },
    },
  } as Block,

  promotionCarousel: {
    blockType: 'carousel',
    contractVersion: '1.1',
    title: 'Current Promotions',
    items: [
      {
        id: 'promo-1',
        title: 'Happy Hour 5-7pm',
        image: 'https://cms.example.com/media/happy-hour.jpg',
        badge: 'Daily',
      },
      {
        id: 'promo-2',
        title: 'Family Bundle',
        image: 'https://cms.example.com/media/bundle.jpg',
        badge: 'Weekend',
      },
    ],
  } as Block,

  menuGrid: {
    blockType: 'cardGrid',
    contractVersion: '1.1',
    title: 'Menu Categories',
    cards: [
      { id: 'breakfast', title: 'Desayuno', icon: '☕' },
      { id: 'lunch', title: 'Almuerzo', icon: '🌮' },
      { id: 'dinner', title: 'Cena', icon: '🍽️' },
      { id: 'drinks', title: 'Bebidas', icon: '🥤' },
    ],
  } as Block,

  privacyNotice: {
    blockType: 'textBlock',
    contractVersion: '1.1',
    title: 'Privacy Policy',
    content: 'We respect your privacy...',
  } as Block,
};

/**
 * Factory: Create a minimal valid block of any type
 */
export function createBlock(
  blockType: string,
  overrides: Partial<Block> = {}
): Block {
  return {
    blockType,
    contractVersion: '1.1',
    ...overrides,
  } as Block;
}

/**
 * Factory: Create a block with optional fields
 */
export function createBlockWithFields(
  blockType: string,
  fields: Record<string, unknown> = {}
): Block {
  return {
    blockType,
    contractVersion: '1.1',
    ...fields,
  } as Block;
}

/**
 * Factory: Create multiple blocks
 */
export function createBlocks(count: number, blockType: string = 'textBlock'): Block[] {
  return Array.from({ length: count }, (_, i) =>
    createBlock(blockType, {
      id: `block-${i}`,
      title: `Block ${i}`,
    })
  );
}
