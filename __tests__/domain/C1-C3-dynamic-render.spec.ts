/**
 * C1/C3: Dynamic Rendering & Forward Compatibility
 * 
 * Risk C1: Unknown blockType crashes renderer (score: 18, mandatory)
 * Risk C3: Missing optional field rendered as text (score: 18, mandatory)
 * 
 * Tests that BlockTypeRegistry handles unknown blocks gracefully
 * and missing optional fields don't crash rendering.
 */

import { BlockTypeRegistry, validateBlock, safeBlockRender } from '../../src/domain/block-registry';

describe('C1/C3: Dynamic rendering & forward compatibility', () => {
  let registry: BlockTypeRegistry;

  beforeEach(() => {
    registry = new BlockTypeRegistry();
  });

  describe('C1: Unknown blockType doesn\'t crash', () => {
    it('recognizes known block types', () => {
      expect(registry.isSupported('restaurantHero')).toBe(true);
      expect(registry.isSupported('carousel')).toBe(true);
      expect(registry.isSupported('textBlock')).toBe(true);
    });

    it('returns false for unknown block types', () => {
      expect(registry.isSupported('unknownFutureBlock')).toBe(false);
      expect(registry.isSupported('customBlock')).toBe(false);
    });

    it('provides safe fallback for unknown block', () => {
      const fallback = registry.getFallback('unknownFutureBlock');
      expect(['hidden', 'text', 'placeholder']).toContain(fallback);
    });

    it('safely renders unknown block without crash', () => {
      const unknownBlock = {
        blockType: 'futureFeatureBlock',
        contractVersion: '1.1',
        futureField: 'some data',
      };

      const result = safeBlockRender(unknownBlock);

      expect(result.isValid).toBe(false);
      expect(result.fallback).toBe('hidden');
      expect(result.blockType).toBe('futureFeatureBlock');
    });

    it('calls onUnknownType callback', () => {
      const unknownBlock = {
        blockType: 'unknownBlock',
        contractVersion: '1.1',
      };

      const callback = jest.fn();
      safeBlockRender(unknownBlock, callback);

      expect(callback).toHaveBeenCalledWith('unknownBlock');
    });

    it('validates block shape correctly', () => {
      const validBlock = {
        blockType: 'textBlock',
        contractVersion: '1.1',
        content: 'Hello',
      };

      expect(validateBlock(validBlock)).toBe(true);
    });

    it('rejects invalid block shapes', () => {
      expect(validateBlock(null)).toBe(false);
      expect(validateBlock(undefined)).toBe(false);
      expect(validateBlock({})).toBe(false);
      expect(validateBlock({ blockType: 'text' })).toBe(false); // Missing contractVersion
      expect(validateBlock({ contractVersion: '1.1' })).toBe(false); // Missing blockType
    });
  });

  describe('C3: Missing optional fields handled gracefully', () => {
    it('accepts block with missing optional fields', () => {
      const minimalBlock = {
        blockType: 'textBlock',
        contractVersion: '1.1',
        // No content, no title, no metadata
      };

      expect(validateBlock(minimalBlock)).toBe(true);
    });

    it('distinguishes between missing required and optional', () => {
      const noContractVersion = {
        blockType: 'textBlock',
        // Missing contractVersion
      };

      expect(validateBlock(noContractVersion)).toBe(false);
    });

    it('supports additive fields (A3 forward compatibility)', () => {
      const blockWithExtra = {
        blockType: 'textBlock',
        contractVersion: '1.1',
        content: 'Hello',
        futureField1: 'value1',
        futureField2: { nested: 'object' },
      };

      // Should validate despite extra fields
      expect(validateBlock(blockWithExtra)).toBe(true);
    });

    it('handles empty optional arrays gracefully (E1)', () => {
      const emptyArrayBlock = {
        blockType: 'carousel',
        contractVersion: '1.1',
        items: [], // Empty array
        metadata: {}, // Empty object
      };

      expect(validateBlock(emptyArrayBlock)).toBe(true);
    });

    it('handles null optional fields', () => {
      const nullFields = {
        blockType: 'textBlock',
        contractVersion: '1.1',
        content: null,
        image: null,
        metadata: null,
      };

      expect(validateBlock(nullFields)).toBe(true);
    });

    it('registry handles mixed valid/invalid blocks', () => {
      const blocks = [
        { blockType: 'textBlock', contractVersion: '1.1' },
        { blockType: 'unknownBlock', contractVersion: '1.1' },
        { blockType: 'carousel', contractVersion: '1.1' },
        null,
        { blockType: 'carousel' }, // Invalid: no contractVersion
      ];

      const validBlocks = blocks.filter(validateBlock);
      expect(validBlocks.length).toBe(3);
    });

    it('extracts contract version correctly', () => {
      const block = {
        blockType: 'textBlock',
        contractVersion: '1.1',
      };

      expect(validateBlock(block)).toBe(true);

      // Invalid version
      const invalidVersion = {
        blockType: 'textBlock',
        contractVersion: '1.0',
      };

      expect(validateBlock(invalidVersion)).toBe(false);
    });
  });

  describe('registry extensibility', () => {
    it('allows registration of custom block types', () => {
      registry.register('customBlock', {
        displayName: 'Custom Block',
        supportsOptionalFields: true,
        fallbackComponent: 'placeholder',
      });

      expect(registry.isSupported('customBlock')).toBe(true);
    });

    it('lists all registered types', () => {
      const types = registry.listTypes();
      expect(types.length).toBeGreaterThan(0);
      expect(types).toContain('textBlock');
      expect(types).toContain('carousel');
    });

    it('retrieves metadata for registered types', () => {
      const meta = registry.get('textBlock');
      expect(meta).toBeDefined();
      expect(meta?.displayName).toBe('Text Block');
      expect(meta?.supportsOptionalFields).toBe(true);
    });

    it('returns null for unknown types when querying metadata', () => {
      const meta = registry.get('unknownType');
      expect(meta).toBeNull();
    });
  });
});
