import { defineConfig } from 'vitest/config';

// Relative base so the production build works under a GitHub Pages subpath
// such as https://<user>.github.io/Lantern-Keepers/.
export default defineConfig({
  base: './',
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
});
