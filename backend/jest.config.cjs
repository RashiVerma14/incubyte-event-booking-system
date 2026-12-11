/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src/tests'],
  testMatch: ['**/*.test.ts'],
  clearMocks: true,
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/server.ts',
    '!src/utils/seed.ts',
    '!src/tests/**',
    '!src/types/**',
  ],
  coverageDirectory: 'coverage',
  testTimeout: 30000,
};
