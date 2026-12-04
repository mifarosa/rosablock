import { defineConfig } from 'vitest/config';

// Only the pure game logic is tested here; screens run in Expo.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
