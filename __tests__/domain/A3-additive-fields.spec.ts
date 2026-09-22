/**
 * A3: Additive Field Tolerance
 * 
 * Risk A3: Additive field breaks over-strict parser
 * 
 * Tests that Zod envelope validation tolerates extra fields
 * that may come from newer API versions (.passthrough()).
 * This is critical for forward compatibility.
 */

import { EnvelopeV1_1 } from '../../src/domain/envelope';

describe('A3: Additive field tolerance via .passthrough()', () => {
  const validEnvelope = {
    contractVersion: '1.1',
    payload: { blocks: [] },
    metadata: {
      timestamp: '2026-09-21T12:00:00Z',
      platform: 'android' as const,
      appVersion: '2.4.0',
      market: 'US' as const,
      audience: 'public' as const,
    },
  };

  it('accepts extra top-level fields', () => {
    const withExtra = {
      ...validEnvelope,
      futureField: 'value',
      anotherNewThing: { nested: true },
    };
    const result = EnvelopeV1_1.safeParse(withExtra);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.futureField).toBe('value');
      expect(result.data.anotherNewThing).toEqual({ nested: true });
    }
  });

  it('accepts extra metadata fields', () => {
    const withExtra = {
      ...validEnvelope,
      metadata: {
        ...validEnvelope.metadata,
        newMetadataField: 'something',
      },
    };
    const result = EnvelopeV1_1.safeParse(withExtra);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.metadata.newMetadataField).toBe('something');
    }
  });

  it('preserves payload as-is (unknown type)', () => {
    const complex = {
      ...validEnvelope,
      payload: {
        blocks: [
          {
            type: 'text',
            content: 'hello',
            futureBlockProp: 'new feature',
          },
        ],
        metaField: 'future',
      },
    };
    const result = EnvelopeV1_1.safeParse(complex);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.payload).toEqual(complex.payload);
    }
  });

  it('does not strip extra fields from parsed result', () => {
    const withExtra = {
      ...validEnvelope,
      experimentalFeature: true,
    };
    const result = EnvelopeV1_1.safeParse(withExtra);
    expect(result.success).toBe(true);
    if (result.success) {
      // passthrough() means extra fields are included in the parsed output
      expect(result.data).toHaveProperty('experimentalFeature');
    }
  });
});
