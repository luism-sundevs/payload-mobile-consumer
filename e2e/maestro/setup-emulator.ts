/**
 * Emulator Setup & Configuration
 *
 * Initializes Android emulator for Maestro E2E testing.
 * Handles AVD creation, boot, app installation, and cleanup.
 *
 * Usage:
 *   npx tsx e2e/maestro/setup-emulator.ts [--boot] [--install] [--cleanup]
 */

import { execSync, spawn, spawnSync } from 'child_process';
import { mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { platform } from 'os';

const AVD_NAME = process.env.EMULATOR_NAME || 'Pixel_4_API_33';
const APP_ID = 'com.casamaiz.consumer';
const ANDROID_HOME = process.env.ANDROID_HOME || '';
const TIMEOUT_BOOT = 60000; // 60 seconds

class EmulatorSetup {
  private avdName: string;
  private appId: string;

  constructor(avdName: string = AVD_NAME, appId: string = APP_ID) {
    this.avdName = avdName;
    this.appId = appId;
  }

  /**
   * Check if emulator is already running
   */
  isRunning(): boolean {
    try {
      const output = execSync('adb devices', { encoding: 'utf-8' });
      return output.includes('emulator') && !output.includes('offline');
    } catch {
      return false;
    }
  }

  /**
   * Boot emulator
   */
  boot(timeout: number = TIMEOUT_BOOT): void {
    console.log(`\n🚀 Booting Android Emulator: ${this.avdName}`);

    if (this.isRunning()) {
      console.log('✅ Emulator already running');
      return;
    }

    try {
      // Start emulator in background
      console.log(`   Starting AVD: ${this.avdName}`);

      const emulatorPath = this.getEmulatorPath();
      if (!emulatorPath) {
        throw new Error('emulator command not found. Ensure ANDROID_HOME is set.');
      }

      // Spawn emulator process (non-blocking on Windows/Linux, background on macOS)
      if (platform() === 'darwin') {
        // macOS: use nohup to background
        const proc = spawn('nohup', [emulatorPath, '-avd', this.avdName], {
          detached: true,
          stdio: 'ignore',
        });
        proc.unref();
      } else {
        // Windows/Linux: spawn detached
        const proc = spawn(emulatorPath, ['-avd', this.avdName], {
          detached: true,
          stdio: 'ignore',
        });
        proc.unref();
      }

      // Wait for emulator to boot
      console.log('   Waiting for emulator to boot...');
      const startWait = Date.now();

      while (Date.now() - startWait < timeout) {
        try {
          const devices = execSync('adb devices', { encoding: 'utf-8' });
          if (devices.includes('device') && !devices.includes('offline')) {
            console.log('✅ Emulator booted successfully');
            return;
          }
        } catch {
          // adb not ready yet
        }

        // Wait 2 seconds before retrying
        this.sleep(2000);
      }

      throw new Error(`Emulator failed to boot within ${timeout}ms`);
    } catch (error) {
      console.error(`❌ Failed to boot emulator: ${error}`);
      throw error;
    }
  }

  /**
   * Kill emulator
   */
  kill(): void {
    console.log('\n🛑 Killing Android Emulator');

    try {
      execSync('adb emu kill', { stdio: 'ignore' });
      console.log('✅ Emulator killed');

      // Wait for shutdown
      this.sleep(2000);
    } catch {
      console.warn('⚠️  Emulator already stopped or kill failed');
    }
  }

  /**
   * Install app on emulator
   */
  installApp(apkPath: string): void {
    console.log(`\n📦 Installing app: ${this.appId}`);

    if (!existsSync(apkPath)) {
      throw new Error(`APK not found: ${apkPath}`);
    }

    try {
      // Uninstall first (to ensure clean state)
      try {
        execSync(`adb uninstall ${this.appId}`, { stdio: 'ignore' });
      } catch {
        // Already uninstalled
      }

      // Install APK
      console.log(`   Installing: ${apkPath}`);
      execSync(`adb install "${apkPath}"`, { stdio: 'inherit' });

      console.log(`✅ App installed: ${this.appId}`);
    } catch (error) {
      console.error(`❌ Failed to install app: ${error}`);
      throw error;
    }
  }

  /**
   * Verify app is installed
   */
  verifyAppInstalled(): boolean {
    try {
      const output = execSync('adb shell pm list packages', {
        encoding: 'utf-8',
      });
      return output.includes(this.appId);
    } catch {
      return false;
    }
  }

  /**
   * Launch app
   */
  launchApp(): void {
    console.log(`\n▶️  Launching app: ${this.appId}`);

    try {
      execSync(
        `adb shell am start -n ${this.appId}/.MainActivity`,
        { stdio: 'inherit' }
      );

      console.log('✅ App launched');
      this.sleep(3000); // Wait for app to fully load
    } catch (error) {
      console.error(`❌ Failed to launch app: ${error}`);
      throw error;
    }
  }

  /**
   * Collect logs from emulator
   */
  collectLogs(outputDir: string): void {
    console.log(`\n📋 Collecting device logs`);

    mkdirSync(outputDir, { recursive: true });

    try {
      // Collect logcat
      const logcatFile = join(outputDir, 'logcat.log');
      execSync(`adb logcat -d > "${logcatFile}"`);
      console.log(`   ✅ Logcat saved: ${logcatFile}`);

      // Collect dmesg (kernel logs)
      const dmesgFile = join(outputDir, 'dmesg.log');
      try {
        execSync(`adb shell dmesg > "${dmesgFile}"`);
        console.log(`   ✅ Dmesg saved: ${dmesgFile}`);
      } catch {
        // dmesg may not be available
      }
    } catch (error) {
      console.warn(`⚠️  Failed to collect some logs: ${error}`);
    }
  }

  /**
   * Take screenshot
   */
  screenshot(outputDir: string, name: string = 'screenshot'): string {
    mkdirSync(outputDir, { recursive: true });

    const filename = `${name}_${Date.now()}.png`;
    const filepath = join(outputDir, filename);

    try {
      execSync(`adb shell screencap -p /sdcard/${filename}`, {
        stdio: 'ignore',
      });
      execSync(`adb pull /sdcard/${filename} "${filepath}"`, {
        stdio: 'ignore',
      });

      console.log(`   📸 Screenshot saved: ${filepath}`);
      return filepath;
    } catch (error) {
      console.warn(`⚠️  Failed to take screenshot: ${error}`);
      return '';
    }
  }

  /**
   * Clear app data (reset state)
   */
  clearAppData(): void {
    console.log(`\n🗑️  Clearing app data: ${this.appId}`);

    try {
      execSync(`adb shell pm clear ${this.appId}`, { stdio: 'inherit' });
      console.log('✅ App data cleared');
    } catch (error) {
      console.error(`❌ Failed to clear app data: ${error}`);
    }
  }

  /**
   * Get device info
   */
  getDeviceInfo(): void {
    console.log('\n📱 Device Info:');

    try {
      const info = {
        model: execSync('adb shell getprop ro.product.model', {
          encoding: 'utf-8',
        }).trim(),
        android: execSync('adb shell getprop ro.build.version.release', {
          encoding: 'utf-8',
        }).trim(),
        api: execSync('adb shell getprop ro.build.version.sdk', {
          encoding: 'utf-8',
        }).trim(),
      };

      console.log(`   Model: ${info.model}`);
      console.log(`   Android: ${info.android}`);
      console.log(`   API Level: ${info.api}`);
    } catch (error) {
      console.warn(`⚠️  Failed to get device info: ${error}`);
    }
  }

  /**
   * Parse command-line arguments
   */
  private parseArgs(): {
    boot?: boolean;
    install?: boolean;
    cleanup?: boolean;
    apk?: string;
  } {
    const args = process.argv.slice(2);
    const result: {
      boot?: boolean;
      install?: boolean;
      cleanup?: boolean;
      apk?: string;
    } = {};

    for (let i = 0; i < args.length; i++) {
      if (args[i] === '--boot') result.boot = true;
      const nextArg = args[i + 1];
      if (args[i] === '--install' && nextArg) {
        result.install = true;
        result.apk = nextArg;
        i++;
      }
      if (args[i] === '--cleanup') result.cleanup = true;
    }

    return result;
  }

  /**
   * Get emulator executable path
   */
  private getEmulatorPath(): string {
    const androidHome = ANDROID_HOME || process.env.ANDROID_HOME;
    if (!androidHome) {
      return 'emulator'; // Hope it's in PATH
    }

    return join(androidHome, 'emulator', 'emulator');
  }

  /**
   * Sleep utility
   */
  private sleep(ms: number): void {
    const start = Date.now();
    while (Date.now() - start < ms) {
      // Busy wait (simple implementation)
    }
  }
}

/**
 * Main execution
 */
async function main(): Promise<void> {
  const setup = new EmulatorSetup();

  console.log('🎬 Android Emulator Setup');
  console.log(`   AVD: ${AVD_NAME}`);
  console.log(`   App: ${APP_ID}`);

  const args = process.argv.slice(2);

  try {
    if (args.includes('--boot')) {
      setup.boot();
      setup.getDeviceInfo();
    }

    if (args.includes('--install')) {
      const apkIndex = args.indexOf('--install');
      const apkPath = args[apkIndex + 1];
      if (apkPath) {
        setup.installApp(apkPath);
      }
    }

    if (args.includes('--launch')) {
      setup.launchApp();
    }

    if (args.includes('--info')) {
      setup.getDeviceInfo();
    }

    if (args.includes('--clear')) {
      setup.clearAppData();
    }

    if (args.includes('--screenshot')) {
      setup.screenshot('./reports/e2e/maestro/screenshots', 'manual');
    }

    if (args.includes('--cleanup')) {
      setup.kill();
    }

    console.log('\n✅ Emulator setup complete');
  } catch (error) {
    console.error(`\n❌ Setup failed: ${error}`);
    process.exit(1);
  }
}

main();
