import { describe, expect, it, vi } from 'vitest';
import { BILLS, TIMELINE_EVENTS } from './data';
import worker from './index';

type Env = Parameters<typeof worker.scheduled>[1];

/** The page as the Worker really serves it — no stubs on the render path. */
async function page(): Promise<string> {
  const limiter = { limit: vi.fn(async () => ({ success: true })) };
  // SAFETY: GET / reads no bindings; the stubs exist only to satisfy the type.
  const env = {
    AI: { run: vi.fn() } as unknown as Ai,
    FRESHNESS: { get: vi.fn(async () => null), put: vi.fn() } as unknown as KVNamespace,
    MEDIA_LIMIT: limiter,
    CHAT_LIMIT: limiter,
    SITE_ORIGIN: 'https://16bedlimit.com',
  } satisfies Env;
  const res = await worker.fetch(new Request('https://16bedlimit.com/'), env);
  expect(res.status).toBe(200);
  return res.text();
}

describe('the distance-to-repeal panels, as served', () => {
  it('renders the score, the rubric, every bill and every tick', async () => {
    const html = await page();
    expect(html).toContain('<p class="dr__pct">20%</p>');
    expect(html).toContain('An estimate, by the rubric below — not a prediction.');
    expect(html).toContain(
      'The distance left is a Senate repeal bill, a hearing, a markup, two floor votes, and a signature.',
    );
    expect(html.match(/class="dr__r (is-done|is-miss)"/g)).toHaveLength(7);
    expect(html).toContain('20 / 100');
    // The bar is as wide as the score.
    expect(html).toContain('style="width:20%"');
    // All nine bills are on the spectrum track, and in the accessible list.
    const track = html.slice(
      html.indexOf('class="dr__track"'),
      html.indexOf('class="dr__speclist"'),
    );
    for (const b of BILLS) expect(track, b.number).toContain(b.number);
    expect(html.match(/class="dr__m is-(up|dn)/g)).toHaveLength(6);
    expect(html.match(/class="dr__m is-repeal/g)).toHaveLength(3);
    // Nothing has advanced, so no marker is filled.
    expect(track).not.toContain('is-filled');
    // Timeline: one tick per event.
    expect(html.match(/class="dr__tick /g)).toHaveLength(TIMELINE_EVENTS.length);
    expect(html).toContain('Nine bills live; three at full repeal');
  });

  it('sits after the hero and before the system readout', async () => {
    const html = await page();
    const hero = html.indexOf('id="headline-note"');
    const dist = html.indexOf('id="distance"');
    const law = html.indexOf('id="law-moving"');
    const readout = html.indexOf('System readout');
    expect(hero).toBeGreaterThan(0);
    expect(dist).toBeGreaterThan(hero);
    expect(law).toBeGreaterThan(dist);
    expect(readout).toBeGreaterThan(law);
  });

  it('dates the page 2026-12-01 in the sitemap', async () => {
    const limiter = { limit: vi.fn(async () => ({ success: true })) };
    const env = {
      AI: { run: vi.fn() } as unknown as Ai,
      MEDIA_LIMIT: limiter,
      CHAT_LIMIT: limiter,
      SITE_ORIGIN: 'https://16bedlimit.com',
    } satisfies Env;
    const res = await worker.fetch(new Request('https://16bedlimit.com/sitemap.xml'), env);
    expect(await res.text()).toContain(
      '<loc>https://16bedlimit.com/</loc><lastmod>2026-12-01</lastmod>',
    );
  });
});
