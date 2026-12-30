import { defineConfig } from 'vitest/config'

// The database suite runs against stowage-dev with the keys in .env.local. Workers inherit
// process.env, so loading it here reaches every test file. Not part of `npm run check` or CI.
process.loadEnvFile('.env.local')

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/db/**/*.db.test.ts'],
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 60_000,
  },
})
