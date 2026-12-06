import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
    testTimeout: 30000,
    hookTimeout: 120000, // la primera vez descarga el binario de MongoDB en memoria
    fileParallelism: false,
  },
});
