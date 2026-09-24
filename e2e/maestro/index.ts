/**
 * Maestro E2E Test Orchestrator
 * 
 * Main entry point for running Maestro flows on Android emulator.
 * Usage: npx tsx e2e/maestro/index.ts [--flow <name>] [--emulator <name>]
 */

import { join } from 'path';
import { readdirSync } from 'fs';
import MaestroRunner from './runner';
import { getConfig } from './config';

const config = getConfig();

/**
 * Parse command-line arguments
 */
function parseArgs(): { flows?: string[]; emulator?: string } {
  const args = process.argv.slice(2);
  const result: { flows?: string[]; emulator?: string } = {};

  for (let i = 0; i < args.length; i++) {
    const nextArg = args[i + 1];
    if (args[i] === '--flow' && nextArg) {
      result.flows = [nextArg];
      i++;
    }
    if (args[i] === '--emulator' && nextArg) {
      result.emulator = nextArg;
      i++;
    }
  }

  return result;
}

/**
 * Get list of available flows
 */
function getAvailableFlows(): string[] {
  const flowsDir = join(config.baseDir, config.flowsDir);
  try {
    return readdirSync(flowsDir)
      .filter((f) => f.endsWith('.yaml'))
      .map((f) => join(flowsDir, f));
  } catch {
    console.error(`❌ Flows directory not found: ${flowsDir}`);
    return [];
  }
}

/**
 * Main entry point
 */
async function main(): Promise<void> {
  const args = parseArgs();

  console.log('\n🎬 Maestro E2E Test Runner');
  console.log(`📱 Device: ${args.emulator || config.emulatorName}`);
  console.log(`🏃 App ID: ${config.appId}`);

  // Get flows to run
  const flows = args.flows && args.flows.length > 0 ? args.flows : getAvailableFlows();

  if (flows.length === 0) {
    console.error('❌ No flows found to run');
    process.exit(1);
  }

  console.log(`\n📋 Running ${flows.length} flow(s):`);
  flows.forEach((f) => {
    console.log(`   - ${f.split('/').pop()}`);
  });

  // Run flows
  const runner = new MaestroRunner();
  const results = await runner.runAllFlows(flows);

  // Generate reports
  runner.saveJunitReport();
  runner.generateSummary();

  // Exit with appropriate code
  const exitCode = runner.allPassed() ? 0 : 1;
  process.exit(exitCode);
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
