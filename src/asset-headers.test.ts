import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// public/_headers is the static-asset cache policy. The platform default
// (max-age=0, must-revalidate) forced a revalidation round-trip per asset
// per repeat visit; these assertions keep the measured fix from regressing
// and keep non-fingerprinted assets out of year-long immutable caching.
const headers = readFileSync(new URL('../public/_headers', import.meta.url), 'utf8');

function ruleFor(path: string): string {
  const lines = headers.split('\n');
  const start = lines.findIndex((line) => line.trim() === path);
  expect(start, `missing _headers rule for ${path}`).toBeGreaterThanOrEqual(0);
  const block: string[] = [];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() === '' || !line.startsWith(' ')) break;
    block.push(line.trim());
  }
  return block.join('\n');
}

describe('static asset cache headers', () => {
  it('serves fonts immutable for a year', () => {
    expect(ruleFor('/fonts/*')).toContain('Cache-Control: public, max-age=31536000, immutable');
  });

  it('bounds non-fingerprinted assets instead of making them immutable', () => {
    for (const path of [
      '/favicon.ico',
      '/apple-touch-icon.png',
      '/reports/*',
      '/webmcp.js',
      '/webmcp-tools.js',
    ]) {
      const rule = ruleFor(path);
      expect(rule).toContain('stale-while-revalidate=');
      expect(rule).not.toContain('immutable');
    }
  });

  it('never blanket-caches every asset or the HTML shell', () => {
    const paths = headers
      .split('\n')
      .filter((line) => line.startsWith('/'))
      .map((line) => line.trim());
    expect(paths).not.toContain('/*');
    expect(paths).not.toContain('/');
  });
});
