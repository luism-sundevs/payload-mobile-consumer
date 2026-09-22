/**
 * Maestro Test Runner
 * 
 * Orchestrates Maestro flow execution, artifact capture, and reporting.
 * Handles Android emulator lifecycle and result aggregation.
 */

import { execSync } from 'child_process';
import { mkdirSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { getConfig } from './config';

export interface MaestroTestResult {
  flow: string;
  status: 'pass' | 'fail' | 'skip';
  duration: number;
  errorMessage?: string;
  screenshots?: string[];
  logs?: string[];
}

export class MaestroRunner {
  private config = getConfig();
  private results: MaestroTestResult[] = [];

  /**
   * Run a single Maestro flow
   */
  async runFlow(flowPath: string): Promise<MaestroTestResult> {
    const flowName = flowPath.split('/').pop() || 'unknown';
    const startTime = Date.now();

    try {
      console.log(`\n▶️  Running flow: ${flowName}`);

      // Build maestro command
      const command = [
        'maestro',
        'test',
        flowPath,
        `--device ${this.config.emulatorName}`,
        `--output ${this.config.resultsDir}`,
      ].join(' ');

      // Execute flow
      execSync(command, {
        stdio: 'inherit',
        cwd: this.config.baseDir,
      });

      const duration = Date.now() - startTime;

      console.log(`✅ Flow passed: ${flowName} (${duration}ms)`);

      return {
        flow: flowName,
        status: 'pass',
        duration,
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : String(error);

      console.error(`❌ Flow failed: ${flowName}`);
      console.error(`   Error: ${errorMessage}`);

      return {
        flow: flowName,
        status: 'fail',
        duration,
        errorMessage,
      };
    }
  }

  /**
   * Run all flows in sequence
   */
  async runAllFlows(flows: string[]): Promise<MaestroTestResult[]> {
    this.results = [];

    // Ensure output directory exists
    mkdirSync(this.config.resultsDir, { recursive: true });

    for (const flow of flows) {
      const result = await this.runFlow(flow);
      this.results.push(result);
    }

    return this.results;
  }

  /**
   * Generate JUnit XML report for CI integration
   */
  generateJunitReport(): string {
    const passes = this.results.filter((r) => r.status === 'pass').length;
    const failures = this.results.filter((r) => r.status === 'fail').length;
    const totalTime = this.results.reduce((sum, r) => sum + r.duration, 0);

    const testCases = this.results
      .map(
        (result) => `
    <testcase name="${result.flow}" time="${(result.duration / 1000).toFixed(2)}">
      ${result.status === 'fail' ? `<failure message="${result.errorMessage || 'Unknown error'}" />` : ''}
    </testcase>
  `
      )
      .join('');

    return `<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite name="Maestro E2E" tests="${this.results.length}" failures="${failures}" skipped="0" time="${(totalTime / 1000).toFixed(2)}">
${testCases}
  </testsuite>
</testsuites>`;
  }

  /**
   * Save JUnit report to file
   */
  saveJunitReport(): void {
    const reportPath = join(this.config.resultsDir, 'junit-results.xml');
    const reportContent = this.generateJunitReport();

    mkdirSync(this.config.resultsDir, { recursive: true });
    writeFileSync(reportPath, reportContent);

    console.log(`\n📊 JUnit report saved: ${reportPath}`);
  }

  /**
   * Generate summary report
   */
  generateSummary(): void {
    const passes = this.results.filter((r) => r.status === 'pass').length;
    const failures = this.results.filter((r) => r.status === 'fail').length;
    const totalTime = this.results.reduce((sum, r) => sum + r.duration, 0);

    console.log('\n' + '='.repeat(60));
    console.log('📋 Maestro E2E Test Summary');
    console.log('='.repeat(60));
    console.log(`Total tests: ${this.results.length}`);
    console.log(`✅ Passed: ${passes}`);
    console.log(`❌ Failed: ${failures}`);
    console.log(`⏱️  Total time: ${(totalTime / 1000).toFixed(2)}s`);
    console.log('='.repeat(60));

    if (failures > 0) {
      console.log('\n❌ Failed flows:');
      this.results
        .filter((r) => r.status === 'fail')
        .forEach((r) => {
          console.log(`  - ${r.flow}: ${r.errorMessage}`);
        });
    }

    console.log(`\n📁 Artifacts: ${this.config.resultsDir}`);
  }

  /**
   * Get results
   */
  getResults(): MaestroTestResult[] {
    return this.results;
  }

  /**
   * Check if all tests passed
   */
  allPassed(): boolean {
    return this.results.every((r) => r.status === 'pass');
  }
}

export default MaestroRunner;
