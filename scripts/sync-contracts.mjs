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
  // For now: just JSON stringify with sorted keys
  log('Normalizing OpenAPI schema...');
  return JSON.stringify(openapi, Object.keys(openapi).sort(), 2);
}

function computeHash(data) {
  const hash = createHash('sha256').update(data).digest('hex');
  log(`Computed hash: ${hash.substring(0, 8)}...`);
  return hash;
}

async function generateSchemas(openapi) {
  // Phase 2: Generate bootstrap.schema.ts, pages.schema.ts from OpenAPI
  log('Schemas generation deferred to Phase 2 (placeholder stubs exist)');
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
