#!/usr/bin/env tsx

/**
 * Check Contracts Script
 * 
 * Re-fetches OpenAPI, compares SHA256 to contracts/VERSION.
 * Used in pre-push gates to detect contract drift.
 * 
 * Exit codes:
 * 0 = no drift
 * 1 = drift detected or error
 */

import * as fs from 'fs';
import * as path from 'path';
import { createHash } from 'crypto';

const contractsDir = './contracts';
const snapshotPath = path.join(contractsDir, 'openapi.snapshot.json');
const versionPath = path.join(contractsDir, 'VERSION');
const CMS_OPENAPI_URL = 'https://payload-cms-poc-seven.vercel.app/api/openapi.json';

function log(msg: string) {
  console.log(`[check-contracts] ${msg}`);
}

function error(msg: string) {
  console.error(`[check-contracts] ERROR: ${msg}`);
}

function readVersion(): string | null {
  try {
    return fs.readFileSync(versionPath, 'utf-8').trim();
  } catch {
    return null;
  }
}

function computeHash(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

async function main() {
  try {
    log('Checking contract drift...');

    const currentVersion = readVersion();
    if (!currentVersion) {
      error('VERSION file not found. Run `npm run contracts:sync` first.');
      process.exit(1);
    }

    log(`Current VERSION: ${currentVersion.substring(0, 8)}...`);

    log(`Fetching OpenAPI from ${CMS_OPENAPI_URL}...`);
    const response = await fetch(CMS_OPENAPI_URL);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const openapi = await response.json();

    // Normalize identically to sync-contracts.mjs
    const normalized = JSON.stringify(openapi, Object.keys(openapi).sort(), 2);
    const newHash = computeHash(normalized);

    log(`New hash:     ${newHash.substring(0, 8)}...`);

    if (currentVersion === newHash) {
      log('✓ No drift detected');
      process.exit(0);
    } else {
      error('✗ Contract drift detected');
      error(`Expected: ${currentVersion}`);
      error(`Got:      ${newHash}`);
      error('Run `npm run contracts:sync` to update schemas and VERSION.');
      process.exit(1);
    }
  } catch (err) {
    error(`Check failed: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

main();
