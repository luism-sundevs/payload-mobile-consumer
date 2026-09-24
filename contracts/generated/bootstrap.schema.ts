import { z } from 'zod';

/**
 * Bootstrap Schema (Auto-generated from OpenAPI)
 * 
 * Validates the /api/content/v1/bootstrap response envelope and delivery context.
 * Contract version 1.1 required.
 */

// Delivery context: platform, market, audience, appVersion, auth state
export const DeliveryContextSchema = z.object({
  platform: z.enum(['ios', 'android', 'web']),
  market: z.string().min(1),
  authenticationState: z.enum(['guest', 'authenticated']),
  now: z.string().datetime(),
  appVersion: z.string().optional(),
  store: z.string().optional(),
}).strict();

// Content envelope: contractVersion + data + metadata
export const ContentEnvelopeSchema = z.object({
  contractVersion: z.literal('1.1'),
  data: z.unknown(),
  nextChangeAt: z.string().datetime().optional(),
  preview: z.boolean().optional(),
  resolvedContext: DeliveryContextSchema.optional(),
}).strict();

// Bootstrap-specific data shape
export const BootstrapDataSchema = z.object({
  alerts: z.array(z.object({
    id: z.string(),
    title: z.string(),
    message: z.string().optional(),
    dismissible: z.boolean(),
    priority: z.number(),
    revision: z.string(),
    actions: z.array(z.object({
      label: z.string(),
      href: z.string(),
    })),
    placement: z.string().optional(),
    pageSlugs: z.array(z.string()).optional(),
    frequency: z.record(z.unknown()).optional(),
    trigger: z.record(z.unknown()).optional(),
    image: z.unknown().optional(),
    eyebrow: z.string().optional(),
  })),
  experience: z.record(z.unknown()).nullable().optional(),
  featureFlags: z.record(z.boolean()),
  navigation: z.object({
    id: z.string().optional(),
    key: z.string().optional(),
    name: z.string().optional(),
    items: z.array(z.object({
      label: z.string().optional(),
      destination: z.object({
        key: z.string().optional(),
        label: z.string().optional(),
        path: z.string().optional(),
        supportedPlatforms: z.array(z.enum(['ios', 'android', 'web'])).optional(),
      }).nullable().optional(),
      icon: z.string().optional(),
      highlighted: z.boolean().optional(),
    })).optional(),
  }).nullable().optional(),
  operationalControls: z.record(z.unknown()).nullable().optional(),
  promotions: z.array(z.object({
    id: z.string().optional(),
    title: z.string().optional(),
    eyebrow: z.string().optional(),
    description: z.string().optional(),
    placement: z.string().optional(),
    priority: z.number().optional(),
    desktopImage: z.unknown().optional(),
    mobileImage: z.unknown().optional(),
    cta: z.record(z.unknown()).nullable().optional(),
    externalPromotion: z.boolean().optional(),
  })),
});

// Full bootstrap envelope response
export const BootstrapEnvelopeSchema = ContentEnvelopeSchema.extend({
  data: BootstrapDataSchema,
}).strict();

export type DeliveryContext = z.infer<typeof DeliveryContextSchema>;
export type ContentEnvelope = z.infer<typeof ContentEnvelopeSchema>;
export type BootstrapData = z.infer<typeof BootstrapDataSchema>;
export type BootstrapEnvelope = z.infer<typeof BootstrapEnvelopeSchema>;
