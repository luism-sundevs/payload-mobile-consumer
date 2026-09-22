#!/usr/bin/env tsx

/**
 * Setup Environment Script
 * 
 * Validates or creates .env from .env.example
 * Runs platform-specific checks (adb for Android, etc.)
 * 
 * Exit codes:
 * 0 = success, environment ready
 * 1 = critical path missing or validation failed
 * 0 = warning logged, but environment may be usable
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

const ENV_FILE = '.env';
const ENV_EXAMPLE = '.env.example';

function log(msg: string) {
  console.log(`[setup-env] ${msg}`);
}

function error(msg: string) {
  console.error(`[setup-env] ERROR: ${msg}`);
}

function warn(msg: string) {
  console.warn(`[setup-env] WARN: ${msg}`);
}

function getPlatform(): 'win32' | 'darwin' | 'linux' {
  return process.platform as 'win32' | 'darwin' | 'linux';
}

function checkAdb(): boolean {
  try {
    execSync('adb --version', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function checkXcode(): boolean {
  try {
    execSync('xcode-select -p', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function main() {
  log('Validating environment setup...');

  // Check if .env exists
  if (!fs.existsSync(ENV_FILE)) {
    if (!fs.existsSync(ENV_EXAMPLE)) {
      error(`.env.example not found at ${ENV_EXAMPLE}`);
      process.exit(1);
    }

    log(`.env not found, creating from ${ENV_EXAMPLE}`);
    const exampleContent = fs.readFileSync(ENV_EXAMPLE, 'utf-8');
    fs.writeFileSync(ENV_FILE, exampleContent);
    log(`.env created. Please review and edit as needed.`);
  }

  // Validate .env structure
  if (!fs.existsSync(ENV_FILE)) {
    error('Failed to create or find .env');
    process.exit(1);
  }

  log('.env file present');

  // Platform-specific checks
  const platform = getPlatform();
  log(`Platform: ${platform}`);

  if (platform === 'win32' || platform === 'linux') {
    // Android development on Windows/Linux
    if (!checkAdb()) {
      warn('adb not found in PATH. Android emulator features unavailable.');
      warn('Install Android SDK tools or configure PATH.');
    } else {
      log('adb found (Android SDK available)');
    }
  }

  if (platform === 'darwin') {
    // macOS development
    if (!checkXcode()) {
      warn('Xcode command line tools not found.');
      warn('Run: xcode-select --install');
    } else {
      log('Xcode tools found');
    }
  }

  log('Environment setup complete. Ready for development.');
  process.exit(0);
}

main();
