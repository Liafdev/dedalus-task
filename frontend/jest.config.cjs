// jest.config.cjs
module.exports = {
  preset: 'jest-preset-angular',              // <- no imports needed
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/test-setup.ts'],
  testMatch: ['**/?(*.)+(spec).ts'],
  moduleFileExtensions: ['ts', 'html', 'js', 'mjs', 'json'],
  transform: {
    '^.+\\.(ts|mjs|html)$': [
      'jest-preset-angular',
      { tsconfig: '<rootDir>/tsconfig.jest.json', stringifyContentPathRegex: '\\.html$' }
    ]
  }
};
