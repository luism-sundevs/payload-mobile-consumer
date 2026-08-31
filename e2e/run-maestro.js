#!/usr/bin/env node
/**
 * Prepares CMS-driven Maestro environment variables, runs the suite, and copies
 * JUnit output into reports/e2e. Maestro YAML stays thin; this runner is the
 * engineered boundary for fixtures, reporting, and platform selection.
 */
const {spawnSync} = require('node:child_process');
const {mkdirSync, writeFileSync} = require('node:fs');
const {resolve} = require('node:path');

const {load} = require('./lib/cmsEnv');

const platform = process.argv.includes('--android') ? 'android' : 'ios';
process.env.E2E_PLATFORM = platform;

const root = resolve(__dirname, '..');
const flows = resolve(root, 'e2e/maestro/flows');
const reportDir = resolve(root, 'reports/e2e');
mkdirSync(reportDir, {recursive: true});

const run = async () => {
  const env = await load();
  writeFileSync(resolve(reportDir, `${platform}-cms-env.json`), JSON.stringify(env, null, 2));

  const tags = platform === 'android' ? 'critical,privacy,operational,degradation' : 'critical,privacy,operational';
  const maestroArgs = [
    'test',
    '--include-tags',
    tags,
    '--format',
    'junit',
    '--output',
    resolve(reportDir, `${platform}-junit.xml`),
    '--debug-output',
    resolve(reportDir, `${platform}-debug`),
    ...Object.entries(env).flatMap(([key, value]) => ['-e', `${key}=${value}`]),
    flows,
  ];

  const result = spawnSync('maestro', maestroArgs, {stdio: 'inherit', cwd: root, env: process.env});
  if (result.error && result.error.code === 'ENOENT') {
    console.error('Maestro is not installed. See README for iOS and Android setup.');
    process.exit(1);
  }
  process.exit(result.status ?? 1);
};

run().catch(error => {
  console.error(error);
  process.exit(1);
});
