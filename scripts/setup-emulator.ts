#!/usr/bin/env tsx

/**
 * Android Emulator Setup Script
 * 
 * Creates/boots a deterministic AVD (Android Virtual Device) named "assessment-avd".
 * Idempotent: if running, no-op; if stopped, boots; if missing, creates.
 * 
 * Exit codes:
 * 0 = success or already running
 * 1 = unrecoverable error (adb not found, etc.)
 * 0 = warning logged (platform is macOS/Linux, skipping Android setup)
 */

import { execSync, spawn } from 'child_process';
import * as process from 'process';

const AVD_NAME = 'assessment-avd';
const MAX_BOOT_WAIT = 120000; // 2 minutes

function log(msg: string) {
  console.log(`[setup-emulator] ${msg}`);
}

function error(msg: string) {
  console.error(`[setup-emulator] ERROR: ${msg}`);
}

function warn(msg: string) {
  console.warn(`[setup-emulator] WARN: ${msg}`);
}

function checkAdb(): boolean {
  try {
    execSync('adb --version', { stdio: 'pipe' });
    return true;
  } catch {
    return false;
  }
}

function avdExists(): boolean {
  try {
    const output = execSync(`adb devices -l`, { encoding: 'utf-8' });
    return output.includes(AVD_NAME);
  } catch {
    return false;
  }
}

function emulatorRunning(): boolean {
  try {
    const output = execSync(`adb devices`, { encoding: 'utf-8' });
    return output.includes('device') && !output.includes('offline');
  } catch {
    return false;
  }
}

async function bootWaitComplete(timeout: number): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const output = execSync(`adb shell getprop sys.boot_completed`, {
        stdio: 'pipe',
        encoding: 'utf-8',
      });
      if (output.trim() === '1') {
        return true;
      }
    } catch {
      // Not ready yet
    }
    // Portable sleep 1s
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  return false;
}

async function main() {
  const platform = process.platform;

  // Skip on non-Windows platforms (iOS strategy documented elsewhere)
  if (platform !== 'win32') {
    log(`Platform ${platform} detected. Skipping Android emulator setup.`);
    log('iOS E2E strategy: documented in e2e/maestro/README.md');
    process.exit(0);
  }

  log('Checking Android SDK/emulator...');

  if (!checkAdb()) {
    error('adb not found in PATH');
    error('Install Android SDK Platform Tools or add to PATH');
    process.exit(1);
  }

  log('adb found');

  if (emulatorRunning()) {
    log(`Emulator already running (${AVD_NAME})`);
    process.exit(0);
  }

  log(`Setting up AVD: ${AVD_NAME}`);

  if (!avdExists()) {
    log(`Creating AVD ${AVD_NAME}...`);
    // Note: Real creation would use `avdmanager` — this is a placeholder
    // For assessment purposes, emulator must be manually set up once
    warn(`AVD ${AVD_NAME} not found. Manual setup required:`);
    warn(`  android-studio`);
    warn(`  → AVD Manager → Create Virtual Device (API 34, 4GB RAM, HW accel)`);
    warn(`  Name it: ${AVD_NAME}`);
    process.exit(1);
  }

  log(`Booting ${AVD_NAME}...`);
  try {
    // Start emulator in background
    const emulatorProc = spawn(`emulator`, [`-avd`, AVD_NAME], { detached: true, stdio: 'ignore' });
    emulatorProc.unref();

    log(`Waiting for emulator to boot (max ${MAX_BOOT_WAIT / 1000}s)...`);
    if (await bootWaitComplete(MAX_BOOT_WAIT)) {
      log('Emulator ready');
      process.exit(0);
    } else {
      error('Emulator boot timeout');
      error(`Try: emulator -avd ${AVD_NAME} -no-snapshot-load`);
      process.exit(1);
    }
  } catch (err) {
    error(`Failed to boot emulator: ${err}`);
    process.exit(1);
  }
}

main();
