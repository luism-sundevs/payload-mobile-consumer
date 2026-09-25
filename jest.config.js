module.exports = {
  clearMocks: true,
  moduleNameMapper: {
    '^posthog-react-native$': '<rootDir>/test/mocks/posthog-react-native.js',
    '^react-native-config$': '<rootDir>/test/mocks/react-native-config.js',
  },
  preset: '@react-native/jest-preset',
  restoreMocks: true,
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],

  /**
   * CANDIDATE CHANGE - flaky-test fix, not a behaviour change.
   *
   * On a cold Jest cache the baseline suite fails reproducibly: several tests
   * exceed the default 5000 ms timeout while Babel transforms the React Native
   * module graph for the first time. Reproduce with:
   *
   *   npx jest --clearCache && npx jest      # 3-4 suites fail
   *   npx jest                               # all suites pass
   *
   * The failures are "Exceeded timeout of 5000 ms for a test" - first-run
   * transform cost, not product behaviour. The correct fix is a timeout that
   * reflects what the work actually costs, rather than retries (which hide the
   * signal) or per-test overrides (which spread the same workaround across
   * every new test). See README, "Flaky-test prevention".
   */
  testTimeout: 30_000,

  /**
   * CANDIDATE CHANGE - machine-readable reporting.
   *
   * `npm test` keeps the plain console reporter. `npm run test:report` and
   * `npm run test:ci` add JUnit XML at reports/junit.xml. Coverage, which was
   * already wired into test:ci, lands in coverage/.
   */
  coverageDirectory: 'coverage',
  collectCoverageFrom: ['src/**/*.{ts,tsx}', '!src/**/*.d.ts', '!src/config/posthog.ts'],
};
