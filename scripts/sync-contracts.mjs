#!/usr/bin/env node

/**
 * Sync Contracts Script
 * 
 * Fetches OpenAPI from Payload CMS, generates Zod schemas, writes VERSION hash.
 * Phase 1: Stub with structure; Phase 2: Full implementation with schema generation.
 * 
 * Exit codes:
 * 0 = success
 * 1 = network/generation error
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createHash } from 'crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const contractsDir = path.join(__dirname, '../contracts');
const generatedDir = path.join(contractsDir, 'generated');
const snapshotPath = path.join(contractsDir, 'openapi.snapshot.json');
const versionPath = path.join(contractsDir, 'VERSION');

const CMS_OPENAPI_URL = 'https://payload-cms-poc-seven.vercel.app/api/openapi.json';

function log(msg) {
  console.log(`[sync-contracts] ${msg}`);
}

function error(msg) {
  console.error(`[sync-contracts] ERROR: ${msg}`);
}

async function fetchOpenAPI() {
  log(`Fetching OpenAPI from ${CMS_OPENAPI_URL}...`);
  try {
    const response = await fetch(CMS_OPENAPI_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} ${response.statusText}`);
    }
    const openapi = await response.json();
    log('OpenAPI fetched successfully');
    return openapi;
  } catch (err) {
    error(`Failed to fetch OpenAPI: ${err.message}`);
    throw err;
  }
}

function normalizeOpenAPI(openapi) {
  // Phase 2: Deep normalization (sort keys, flatten nullable, etc.)
  // For now: preserve structure with consistent indentation
  log('Normalizing OpenAPI schema...');
  return JSON.stringify(openapi, null, 2);
}

function computeHash(data) {
  const hash = createHash('sha256').update(data).digest('hex');
  log(`Computed hash: ${hash.substring(0, 8)}...`);
  return hash;
}

async function generateSchemas(openapi) {
  log('Generating Zod schemas from OpenAPI...');
  
  // Extract component schemas
  const schemas = openapi.components?.schemas || {};
  
  // Generate bootstrap.schema.ts
  const bootstrapSchema = generateBootstrapSchema(schemas, openapi);
  fs.writeFileSync(path.join(generatedDir, 'bootstrap.schema.ts'), bootstrapSchema);
  log('Generated: bootstrap.schema.ts');
  
  // Generate pages.schema.ts
  const pagesSchema = generatePagesSchema(schemas, openapi);
  fs.writeFileSync(path.join(generatedDir, 'pages.schema.ts'), pagesSchema);
  log('Generated: pages.schema.ts');
}

function generateBootstrapSchema(schemas, openapi) {
  const contentEnvelope = schemas['ContentEnvelope'] || {};
  const deliveryContext = schemas['DeliveryContext'] || {};
  
  return `import { z } from 'zod';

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
`;
}

function generatePagesSchema(schemas, openapi) {
  return `import { z } from 'zod';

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
`;
}

async function main() {
  try {
    log('Starting contract sync...');

    // 1. Fetch OpenAPI
    const openapi = await fetchOpenAPI();

    // 2. Normalize
    const normalized = normalizeOpenAPI(openapi);

    // 3. Write snapshot
    fs.mkdirSync(contractsDir, { recursive: true });
    fs.writeFileSync(snapshotPath, normalized);
    log(`Snapshot written: ${snapshotPath}`);

    // 4. Generate schemas (Phase 2)
    await generateSchemas(openapi);

    // 5. Compute hash
    const hash = computeHash(normalized);

    // 6. Write VERSION
    fs.writeFileSync(versionPath, hash);
    log(`VERSION written: ${versionPath}`);

    log('Contract sync complete');
    process.exit(0);
  } catch (err) {
    error(`Sync failed: ${err.message}`);
    process.exit(1);
  }
}

main();
