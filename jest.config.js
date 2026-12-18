module.exports = {
  testEnvironment: 'node',
  testMatch: ['**/tests/unit/**/*.test.js'],
  setupFilesAfterEnv: ['./tests/unit/setup.js'],
  clearMocks: true,
  restoreMocks: true,
  testTimeout: 15000,
};
