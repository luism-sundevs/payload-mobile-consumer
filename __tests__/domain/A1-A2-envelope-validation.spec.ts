/**
 * A1/A2: Envelope Version & Required Keys Validation
 * 
 * Risk A1: contractVersion not "1.1" accepted silently
 * Risk A2: Required top-level keys missing/renamed
 * 
 * Tests that Zod envelope validation rejects invalid contract versions
 * and enforces all required top-level fields.
 */

import { EnvelopeV1_1 } from '../../src/domain/envelope';
import { z } from 'zod';

describe('A1/A2: Envelope contractVersion & required keys', () => {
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

  describe('A1: contractVersion validation', () => {
    it('accepts exactly "1.1"', () => {
      const result = EnvelopeV1_1.safeParse(validEnvelope);
      expect(result.success).toBe(true);
    });

    it('rejects contractVersion "1.0"', () => {
      const invalid = { ...validEnvelope, contractVersion: '1.0' };
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.flatten().fieldErrors.contractVersion).toBeDefined();
      }
    });

    it('rejects contractVersion "2.0"', () => {
      const invalid = { ...validEnvelope, contractVersion: '2.0' };
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('rejects missing contractVersion', () => {
      const invalid = { ...validEnvelope };
      delete (invalid as any).contractVersion;
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('A2: Required top-level keys', () => {
    it('requires contractVersion, payload, metadata', () => {
      const result = EnvelopeV1_1.safeParse(validEnvelope);
      expect(result.success).toBe(true);
    });

    it('rejects missing payload', () => {
      const invalid = { ...validEnvelope };
      delete (invalid as any).payload;
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('rejects missing metadata', () => {
      const invalid = { ...validEnvelope };
      delete (invalid as any).metadata;
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('rejects null contractVersion', () => {
      const invalid = { ...validEnvelope, contractVersion: null };
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe('A2: Metadata required fields', () => {
    it('requires timestamp, platform, appVersion, market, audience', () => {
      const result = EnvelopeV1_1.safeParse(validEnvelope);
      expect(result.success).toBe(true);
    });

    it('rejects missing platform', () => {
      const invalid = {
        ...validEnvelope,
        metadata: { ...validEnvelope.metadata },
      };
      delete (invalid.metadata as any).platform;
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('rejects invalid platform', () => {
      const invalid = {
        ...validEnvelope,
        metadata: { ...validEnvelope.metadata, platform: 'web' },
      };
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it('rejects invalid appVersion (not semver)', () => {
      const invalid = {
        ...validEnvelope,
        metadata: { ...validEnvelope.metadata, appVersion: 'v2' },
      };
      const result = EnvelopeV1_1.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });
});
