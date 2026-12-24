import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sceneSvg } from '../src/content/shared/scenes.js';
import { keeperInner } from '../src/content/shared/characters.js';
import { icon } from '../src/content/shared/icons.js';
import { isRelit, lightRadius } from '../src/ui/light.js';

const prototype = readFileSync(new URL('../reference/emberwick-prototype.html', import.meta.url), 'utf8');

describe('milestone 3 look', () => {
  it('maps flames 0-8 to the prototype lantern circle and bursts when relit', () => {
    expect(lightRadius(0, false)).toBe('10%');
    expect(lightRadius(5, false)).toBe('40%');
    expect(lightRadius(8, false)).toBe('64%');
    expect(lightRadius(5, true)).toBe('120%');
    expect(prototype).toContain('const map = [10, 16, 22, 28, 34, 40, 48, 56, 64]');
  });

  it('relights on finale pages after Together', () => {
    expect(isRelit({ stepId: 'together.hold' })).toBe(false);
    expect(isRelit({ stepId: 'finale.relit' })).toBe(true);
    expect(isRelit({ finished: true })).toBe(true);
  });

  it('carries prototype scene, character, and icon art without simplifying it', () => {
    const square = sceneSvg('square', { heroes: [{ color: 'red' }, { color: 'yellow' }, { color: 'blue' }, { color: 'white' }] });
    expect(square).toContain('Bakery');
    expect(square).toContain('viewBox="0 0 1180 520"');
    expect(sceneSvg('bakery')).toContain('Honey bread');
    expect(sceneSvg('campfire')).toContain('#f08a2a');
    expect(sceneSvg('alley')).toContain('#3a332c');
    expect(keeperInner('blue')).toContain('circle cx="42" cy="52"');
    expect(icon('loaf')).toContain('#d9a15a');
    expect(prototype).toContain('Honey bread');
    expect(prototype).toContain('M20 32 C8 22 10 10 20 16 C30 10 32 22 20 32Z');
  });

  it('configures GitHub Pages with configure-pages, artifact upload, and deploy-pages', () => {
    const workflow = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8');
    expect(workflow).toContain('actions/configure-pages@v5');
    expect(workflow).toContain('actions/upload-pages-artifact@v3');
    expect(workflow).toContain('path: dist');
    expect(workflow).toContain('actions/deploy-pages@v4');
    expect(workflow).toContain('pages: write');
    expect(workflow).toContain('id-token: write');
    expect(workflow).toContain('contents: read');
  });

  it('bundles Andika and Londrina Solid as local font files', () => {
    const css = readFileSync(new URL('../src/ui/styles.css', import.meta.url), 'utf8');
    expect(css).toContain('Andika-Regular.woff2');
    expect(css).toContain('LondrinaSolid-Regular.woff2');
    expect(css).not.toMatch(/fonts\.googleapis|fonts\.gstatic|https?:\/\//);
    expect(readFileSync(new URL('../src/fonts/Andika-Regular.woff2', import.meta.url)).byteLength).toBeGreaterThan(1000);
    expect(readFileSync(new URL('../src/fonts/LondrinaSolid-Regular.woff2', import.meta.url)).byteLength).toBeGreaterThan(1000);
  });
});
