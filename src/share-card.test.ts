import { describe, expect, it, vi } from 'vitest';
import worker from './index';
import { OG_HEIGHT, OG_WIDTH, ogPng } from './og-image';

type Env = Parameters<typeof worker.scheduled>[1];

const env = (() => {
  const limiter = { limit: vi.fn(async () => ({ success: true })) };
  // SAFETY: GET / and GET /og.png read no bindings; stubs only satisfy the type.
  return {
    AI: { run: vi.fn() } as unknown as Ai,
    FRESHNESS: { get: vi.fn(async () => null), put: vi.fn() } as unknown as KVNamespace,
    MEDIA_LIMIT: limiter,
    CHAT_LIMIT: limiter,
    SITE_ORIGIN: 'https://16bedlimit.com',
  } satisfies Env;
})();

const TITLE = 'The 16-Bed Limit — Repeal Medicaid&#39;s IMD Exclusion';
const SHARE =
  'No sobriety requirement means no recovery. Repeal the IMD exclusion so Medicaid funds real treatment.';

describe('the headline and share card, as served', () => {
  it('title, og:title and og:description carry the approved copy', async () => {
    const res = await worker.fetch(new Request('https://16bedlimit.com/'), env);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain(`<title>${TITLE}</title>`);
    expect(html).toContain(`<meta property="og:title" content="${TITLE}"/>`);
    expect(html).toContain(`<meta property="og:description" content="${SHARE}"/>`);
    expect(html).toContain(
      '<meta property="og:image" content="https://16bedlimit.com/og.png?v=20261216"/>',
    );
    expect(html).not.toContain('psychiatric-care rule');
  });

  it('serves a 1200x630 PNG at the og:image URL', async () => {
    const res = await worker.fetch(new Request('https://16bedlimit.com/og.png?v=20261216'), env);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/png');
    const b = new Uint8Array(await res.arrayBuffer());
    expect(b.length).toBe(ogPng().length);
    // PNG IHDR: width and height are big-endian u32 at bytes 16 and 20.
    const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    expect([dv.getUint32(16), dv.getUint32(20)]).toEqual([OG_WIDTH, OG_HEIGHT]);
    expect([OG_WIDTH, OG_HEIGHT]).toEqual([1200, 630]);
  });
});
