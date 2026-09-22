/**
 * Artifact Capture & Management
 *
 * Handles screenshots, logs, video, and other E2E test artifacts.
 * Integrates with Maestro flows and emulator for comprehensive debugging.
 */

import { execSync } from 'child_process';
import { mkdirSync, existsSync, readdirSync, statSync, renameSync } from 'fs';
import { join } from 'path';

export interface ArtifactConfig {
  baseDir: string;
  screenshotsDir?: string;
  logsDir?: string;
  videosDir?: string;
  captureOnFailure?: boolean;
}

export class ArtifactManager {
  private config: ArtifactConfig;
  private baseDir: string;

  constructor(config: ArtifactConfig) {
    this.config = config;
    this.baseDir = config.baseDir;

    // Create directories
    mkdirSync(this.baseDir, { recursive: true });
    if (config.screenshotsDir) {
      mkdirSync(config.screenshotsDir, { recursive: true });
    }
    if (config.logsDir) {
      mkdirSync(config.logsDir, { recursive: true });
    }
    if (config.videosDir) {
      mkdirSync(config.videosDir, { recursive: true });
    }
  }

  /**
   * Capture screenshot from device
   */
  captureScreenshot(name: string = 'screenshot'): string {
    const screenshotsDir =
      this.config.screenshotsDir || join(this.baseDir, 'screenshots');
    mkdirSync(screenshotsDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `${name}_${timestamp}.png`;
    const filepath = join(screenshotsDir, filename);

    try {
      const tempName = `maestro_${Date.now()}.png`;
      execSync(`adb shell screencap -p /sdcard/${tempName}`, {
        stdio: 'ignore',
      });
      execSync(`adb pull /sdcard/${tempName} "${filepath}"`, {
        stdio: 'ignore',
      });
      execSync(`adb shell rm /sdcard/${tempName}`, { stdio: 'ignore' });

      console.log(`   📸 Screenshot: ${filename}`);
      return filepath;
    } catch (error) {
      console.warn(`   ⚠️  Failed to capture screenshot: ${error}`);
      return '';
    }
  }

  /**
   * Collect device logs (logcat + dmesg)
   */
  collectLogs(): string[] {
    const logsDir = this.config.logsDir || join(this.baseDir, 'logs');
    mkdirSync(logsDir, { recursive: true });

    const files: string[] = [];

    try {
      // Logcat
      const logcatFile = join(logsDir, 'logcat.log');
      execSync(`adb logcat -d > "${logcatFile}"`, { shell: true, stdio: 'ignore' });
      files.push(logcatFile);
      console.log(`   📋 Logcat: logcat.log`);

      // Dmesg (optional)
      try {
        const dmesgFile = join(logsDir, 'dmesg.log');
        execSync(`adb shell dmesg > "${dmesgFile}"`, {
          shell: true,
          stdio: 'ignore',
        });
        files.push(dmesgFile);
        console.log(`   📋 Dmesg: dmesg.log`);
      } catch {
        // dmesg not available
      }

      // App-specific logs (if available)
      try {
        const appLogFile = join(logsDir, 'app-crash.log');
        execSync(
          `adb shell logcat -b crash | head -100 > "${appLogFile}"`,
          { shell: true, stdio: 'ignore' }
        );
        if (existsSync(appLogFile) && statSync(appLogFile).size > 0) {
          files.push(appLogFile);
          console.log(`   📋 App crash logs: app-crash.log`);
        }
      } catch {
        // No crash logs
      }
    } catch (error) {
      console.warn(`   ⚠️  Error collecting logs: ${error}`);
    }

    return files;
  }

  /**
   * Record video of flow execution
   * Note: Maestro may handle this, but we provide option for manual recording
   */
  recordVideo(
    outputFile: string = 'maestro-flow.mp4',
    durationSeconds: number = 60
  ): string {
    const videosDir = this.config.videosDir || join(this.baseDir, 'videos');
    mkdirSync(videosDir, { recursive: true });

    const filepath = join(videosDir, outputFile);

    console.log(
      `   🎥 Recording video (${durationSeconds}s)... (manual implementation)`
    );
    console.log(`      Note: Maestro flows include --output for automatic capture`);

    // In practice, Maestro handles video capture with --output flag
    // This is a placeholder for manual recording via screenrecord
    return filepath;
  }

  /**
   * Collect all artifacts into a report directory
   */
  collectAllArtifacts(reportName: string = 'maestro-report'): void {
    const reportDir = join(this.baseDir, reportName);
    mkdirSync(reportDir, { recursive: true });

    console.log(`\n📦 Collecting artifacts into: ${reportDir}`);

    const artifacts = {
      screenshots: this.config.screenshotsDir
        ? readdirSync(this.config.screenshotsDir).length
        : 0,
      logs: this.config.logsDir ? readdirSync(this.config.logsDir).length : 0,
      videos: this.config.videosDir ? readdirSync(this.config.videosDir).length : 0,
    };

    console.log(`   📸 Screenshots: ${artifacts.screenshots}`);
    console.log(`   📋 Logs: ${artifacts.logs}`);
    console.log(`   🎥 Videos: ${artifacts.videos}`);
  }

  /**
   * Clean up old artifacts (keep last N runs)
   */
  cleanupOldArtifacts(maxRuns: number = 5): void {
    const dirs = [
      this.config.screenshotsDir,
      this.config.logsDir,
      this.config.videosDir,
    ];

    for (const dir of dirs) {
      if (!dir || !existsSync(dir)) continue;

      const files = readdirSync(dir)
        .map((f) => ({
          name: f,
          path: join(dir, f),
          time: statSync(join(dir, f)).mtimeMs,
        }))
        .sort((a, b) => b.time - a.time);

      // Keep only latest maxRuns
      if (files.length > maxRuns) {
        const toDelete = files.slice(maxRuns);
        console.log(`\n🧹 Cleaning up old artifacts in ${dir}`);
        toDelete.forEach((f) => {
          console.log(`   Removing: ${f.name}`);
          try {
            execSync(`rm -rf "${f.path}"`, { stdio: 'ignore' });
          } catch {
            // Silently fail
          }
        });
      }
    }
  }

  /**
   * Generate artifact index HTML for manual review
   */
  generateIndex(): string {
    const screenshotsDir = this.config.screenshotsDir || '';
    const screenshots = screenshotsDir && existsSync(screenshotsDir)
      ? readdirSync(screenshotsDir)
          .filter((f) => f.endsWith('.png'))
          .sort()
      : [];

    const logsDir = this.config.logsDir || '';
    const logs = logsDir && existsSync(logsDir)
      ? readdirSync(logsDir)
          .filter((f) => f.endsWith('.log'))
          .sort()
      : [];

    const html = `<!DOCTYPE html>
<html>
<head>
  <title>Maestro E2E Artifacts</title>
  <style>
    body { font-family: sans-serif; margin: 20px; background: #f5f5f5; }
    h1 { color: #333; }
    h2 { color: #666; margin-top: 30px; }
    .screenshot { margin: 20px 0; padding: 10px; background: white; border-radius: 4px; }
    .screenshot img { max-width: 100%; max-height: 400px; border: 1px solid #ddd; }
    .log { margin: 10px 0; padding: 10px; background: #f0f0f0; border-radius: 4px; }
    a { color: #0066cc; text-decoration: none; }
    a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <h1>🎬 Maestro E2E Test Artifacts</h1>
  <p>Generated: ${new Date().toLocaleString()}</p>

  <h2>📸 Screenshots (${screenshots.length})</h2>
  ${screenshots.length === 0
    ? '<p>No screenshots captured.</p>'
    : screenshots
        .map(
          (s) =>
            `<div class="screenshot"><img src="screenshots/${s}" alt="${s}" /></div>`
        )
        .join('')}

  <h2>📋 Logs (${logs.length})</h2>
  ${logs.length === 0
    ? '<p>No logs captured.</p>'
    : logs
        .map((l) => `<div class="log"><a href="logs/${l}">${l}</a></div>`)
        .join('')}

  <hr />
  <p><small>Artifacts directory structure preserved for CI/CD integration.</small></p>
</body>
</html>`;

    const indexPath = join(this.baseDir, 'index.html');
    require('fs').writeFileSync(indexPath, html);

    console.log(`\n📄 Artifact index: ${indexPath}`);
    return indexPath;
  }
}

export default ArtifactManager;
