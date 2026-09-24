import { z } from 'zod';

/**
 * Pages Schema (Auto-generated from OpenAPI)
 * 
 * Validates /api/content/v1/pages/{slug} and /api/content/v1/legal/{key} responses.
 * Contract version 1.1 required.
 */

// Reuse ContentEnvelope from bootstrap
import { ContentEnvelopeSchema, DeliveryContextSchema } from './bootstrap.schema';

// Block union: every block has blockType + contractVersion
export const BlockSchema = z.object({
  blockType: z.string(),
  contractVersion: z.literal('1.1'),
}).strict().passthrough(); // Forward compatibility: additive fields allowed

// Page layout: array of blocks
export const PageLayoutSchema = z.array(BlockSchema);

// Published page with id, slug, title, layout, timestamps
export const PublicPageSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  indexable: z.boolean(),
  layout: PageLayoutSchema,
  updatedAt: z.string().datetime(),
  meta: z.record(z.unknown()).nullable().optional(),
}).strict();

// Page envelope response
export const PageEnvelopeSchema = ContentEnvelopeSchema.extend({
  data: PublicPageSchema,
}).strict();

// Legal content: generic object + metadata
export const LegalContentSchema = z.object({}).passthrough();

export const LegalEnvelopeSchema = ContentEnvelopeSchema.extend({
  data: LegalContentSchema,
}).strict();

export type Block = z.infer<typeof BlockSchema>;
export type PageLayout = z.infer<typeof PageLayoutSchema>;
export type PublicPage = z.infer<typeof PublicPageSchema>;
export type PageEnvelope = z.infer<typeof PageEnvelopeSchema>;
export type LegalContent = z.infer<typeof LegalContentSchema>;
export type LegalEnvelope = z.infer<typeof LegalEnvelopeSchema>;
