/**
 * Maestro E2E Configuration
 * 
 * Centralized config for emulator setup, timeouts, and artifact paths.
 */

export interface MaestroConfig {
  appId: string;
  emulatorName: string;
  baseDir: string;
  resultsDir: string;
  flowsDir: string;
  waitForAppLaunch: number;
  timeout: {
    default: number;
    element: number;
    navigation: number;
  };
}

export const defaultConfig: MaestroConfig = {
  appId: 'com.casamaiz.consumer',
  emulatorName: process.env.EMULATOR_NAME || 'Pixel_4_API_33',
  baseDir: __dirname,
  resultsDir: process.env.MAESTRO_RESULTS_DIR || '../../reports/e2e/maestro',
  flowsDir: process.env.MAESTRO_FLOWS_DIR || './flows',
  waitForAppLaunch: 10000,
  timeout: {
    default: 30000,
    element: 10000,
    navigation: 15000,
  },
};

export const getConfig = (): MaestroConfig => {
  return {
    ...defaultConfig,
    emulatorName: process.env.EMULATOR_NAME || defaultConfig.emulatorName,
  };
};

export default getConfig();
