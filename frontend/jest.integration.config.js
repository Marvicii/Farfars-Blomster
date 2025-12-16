module.exports = {
  testEnvironment: 'node',
  transform: {
    '^.+\\.js$': 'babel-jest',
  },
  testMatch: ['**/__tests__/integration/**/*.test.js'],
  testTimeout: 10000, // Integration tests may take longer
};
