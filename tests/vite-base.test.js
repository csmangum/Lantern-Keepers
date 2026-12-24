import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('vite config', () => {
  it('uses a relative base so the build works under a GitHub Pages subpath', () => {
    const source = readFileSync(new URL('../vite.config.js', import.meta.url), 'utf8');
    expect(source).toMatch(/base:\s*['"]\.\/['"]/);
  });
});
