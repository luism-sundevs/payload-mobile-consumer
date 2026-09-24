import { z } from 'zod';

/**
 * Envelope v1.1 — Standardized shape for all Casa Maiz API responses
 *
 * Requirements (from risk model A1–A3):
 * - A1: Must support contractVersion "1.1" explicitly
 * - A2: All required top-level keys must be present
 * - A3: Additive fields must be tolerated (via .passthrough())
 */

/**
 * Platform — Where the content is rendered
 * Risk B1: Wrong platform content delivered
 */
export const Platform = z.enum(['ios', 'android']);
export type Platform = z.infer<typeof Platform>;

/**
 * Market — Geographic/regional targeting
 * Risk B3: market/audience ignored
 */
export const Market = z.enum(['US', 'MX']);
export type Market = z.infer<typeof Market>;

/**
 * Audience — User segment (public, premium, etc.)
 * Risk B3: audience filtering
 */
export const Audience = z.enum(['public', 'premium', 'guest']);
export type Audience = z.infer<typeof Audience>;

/**
 * Metadata — Delivery context for the envelope
 * Risk B1, B2, B3, F1: All delivery context constraints
 */
export const MetadataV1_1 = z
  .object({
    timestamp: z.string().datetime('Timestamp must be ISO 8601 datetime'),
    platform: Platform,
    appVersion: z.string().refine(
      (v) => /^\d+\.\d+\.\d+$/.test(v),
      'appVersion must be semantic versioning (X.Y.Z)'
    ),
    market: Market,
    audience: Audience,
  })
  .passthrough();
export type MetadataV1_1 = z.infer<typeof MetadataV1_1>;

/**
 * EnvelopeV1_1 — Main shape for all Casa Maiz API responses
 *
 * - contractVersion: Literal "1.1" (A1)
 * - payload/data: Unknown at this level; refined per endpoint (A2, A3)
 * - metadata: Delivery context (B1, B2, B3, F1)
 * - .passthrough(): Additive fields tolerated for forward compatibility (A3)
 *
 * Risk A4 (OpenAPI divergence) is tested separately via contract defect hunting.
 */
export const EnvelopeV1_1 = z
  .object({
    contractVersion: z
      .literal('1.1')
      .describe('Contract version, must be exactly "1.1"'),
    payload: z.unknown().optional().describe('Endpoint-specific payload, validated per route'),
    data: z.unknown().optional().describe('CMS standard data field (alias for payload)'),
    metadata: MetadataV1_1,
  })
  .passthrough()
  .refine(
    (env) => env.payload !== undefined || env.data !== undefined,
    {
      message: 'Either payload or data must be defined',
      path: ['payload'],
    }
  )
  .describe('Casa Maiz API envelope v1.1 with additive field tolerance');

export type EnvelopeV1_1 = z.infer<typeof EnvelopeV1_1>;

/**
 * Parsing utilities for common patterns
 */
export const parseEnvelope = (data: unknown): EnvelopeV1_1 => {
  return EnvelopeV1_1.parse(data);
};

export const safeParseEnvelope = (data: unknown) => {
  return EnvelopeV1_1.safeParse(data);
};
