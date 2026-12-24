import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('engine purity', () => {
  it('does not touch the DOM or browser globals', () => {
    const dir = join(process.cwd(), 'src/engine');
    const files = readdirSync(dir).filter((name) => name.endsWith('.js'));
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(join(dir, file), 'utf8');
      expect(source, file).not.toMatch(/\b(window|document|navigator|localStorage|indexedDB)\b/);
    }
  });
});
