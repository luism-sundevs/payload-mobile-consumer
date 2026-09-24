/**
 * BlockTypeRegistry
 * 
 * Maps blockType → React component + metadata.
 * Unknown block types render nothing + log (no crash).
 * Risk C1: Unknown blockType crashes renderer
 * Risk C3: Missing optional field rendered as text
 */

import { z } from 'zod';

/**
 * Supported block types (extensible)
 */
export const SupportedBlockType = z.enum([
  'restaurantHero',
  'carousel',
  'cardGrid',
  'restaurantCTA',
  'promoRail',
  'textBlock',
  'imageBlock',
  'cta',
  'content',
  'mediaBlock',
  'archive',
  'formBlock',
]);

export type SupportedBlockType = z.infer<typeof SupportedBlockType>;

/**
 * Generic block shape
 * Every block has blockType + contractVersion; additional fields vary by type
 */
export interface Block {
  blockType: string;
  contractVersion: string;
  [key: string]: unknown;
}

/**
 * Block metadata for rendering decisions
 */
export interface BlockMetadata {
  displayName: string;
  supportsOptionalFields: boolean;
  fallbackComponent?: 'hidden' | 'text' | 'placeholder';
}

/**
 * BlockTypeRegistry
 * Central registry for block type → component mapping
 */
export class BlockTypeRegistry {
  private registry: Map<string, BlockMetadata> = new Map();

  constructor() {
    // Initialize with known block types
    this.registerDefaults();
  }

  /**
   * Register default block types
   */
  private registerDefaults() {
    const supportedTypes: Array<{ type: SupportedBlockType; name: string }> = [
      { type: 'restaurantHero', name: 'Hero Banner' },
      { type: 'carousel', name: 'Carousel' },
      { type: 'cardGrid', name: 'Card Grid' },
      { type: 'restaurantCTA', name: 'CTA Button' },
      { type: 'promoRail', name: 'Promo Rail' },
      { type: 'textBlock', name: 'Text Block' },
      { type: 'imageBlock', name: 'Image Block' },
      { type: 'cta', name: 'Link CTA' },
      { type: 'content', name: 'Generic Content' },
      { type: 'mediaBlock', name: 'Media' },
      { type: 'archive', name: 'Archive' },
      { type: 'formBlock', name: 'Form' },
    ];

    supportedTypes.forEach(({ type, name }) => {
      this.register(type, {
        displayName: name,
        supportsOptionalFields: true, // All blocks tolerate extra fields (A3)
        fallbackComponent: 'hidden',
      });
    });
  }

  /**
   * Register a block type
   */
  register(blockType: string, metadata: BlockMetadata) {
    this.registry.set(blockType, metadata);
  }

  /**
   * Get metadata for a block type
   * Returns null if unknown (safety for C1)
   */
  get(blockType: string): BlockMetadata | null {
    return this.registry.get(blockType) || null;
  }

  /**
   * Check if block type is registered
   */
  isSupported(blockType: string): boolean {
    return this.registry.has(blockType);
  }

  /**
   * Get all registered types
   */
  listTypes(): string[] {
    return Array.from(this.registry.keys());
  }

  /**
   * Fallback behavior for unknown block
   * Risk C1: Return safe fallback instead of crashing
   */
  getFallback(blockType: string): 'hidden' | 'text' | 'placeholder' {
    const metadata = this.get(blockType);
    return metadata?.fallbackComponent || 'hidden';
  }
}

/**
 * Global registry singleton
 */
export const blockRegistry = new BlockTypeRegistry();

/**
 * Utility: Check if block shape is valid
 * Risk C3: Missing optional fields should not crash
 */
export function validateBlock(block: unknown): block is Block {
  if (typeof block !== 'object' || block === null) {
    return false;
  }

  const obj = block as Record<string, unknown>;
  return (
    typeof obj.blockType === 'string' &&
    typeof obj.contractVersion === 'string' &&
    obj.contractVersion === '1.1'
  );
}

/**
 * Utility: Safely render a block or fallback
 * Risk C1: Unknown type → fallback
 * Risk C3: Missing optional → use defaults
 */
export function safeBlockRender(
  block: unknown,
  onUnknownType?: (blockType: string) => void
): {
  isValid: boolean;
  fallback: 'hidden' | 'text' | 'placeholder';
  blockType: string | null;
} {
  if (!validateBlock(block)) {
    return { isValid: false, fallback: 'hidden', blockType: null };
  }

  const blockType = block.blockType;
  const supported = blockRegistry.isSupported(blockType);

  if (!supported) {
    onUnknownType?.(blockType);
    return {
      isValid: false,
      fallback: blockRegistry.getFallback(blockType),
      blockType,
    };
  }

  return {
    isValid: true,
    fallback: 'hidden',
    blockType,
  };
}

export default BlockTypeRegistry;
