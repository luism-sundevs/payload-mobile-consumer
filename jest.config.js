module.exports = {
  clearMocks: true,
  coverageDirectory: '<rootDir>/reports/jest/coverage',
  moduleNameMapper: {
    '^posthog-react-native$': '<rootDir>/test/mocks/posthog-react-native.js',
    '^react-native-config$': '<rootDir>/test/mocks/react-native-config.js',
  },
  preset: '@react-native/jest-preset',
  reporters: [
    'default',
    ['jest-junit', {outputDirectory: '<rootDir>/reports/jest', outputName: 'junit.xml'}],
  ],
  restoreMocks: true,
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
};
