import { describe, expect, it } from 'vitest';
import worker from './index';

const env = { SITE_ORIGIN: 'https://16bedlimit.com' } as never;
const get = (path: string, headers: Record<string, string> = {}) =>
  worker.fetch(new Request(`https://16bedlimit.com${path}`, { headers }), env, {} as never);

describe('agent surfaces are served by the Worker with the right headers', () => {
  it('serves robots.txt with Content-Signal and llms.txt as markdown', async () => {
    const r = await get('/robots.txt');
    expect(r.status).toBe(200);
    expect(await r.text()).toContain('Content-Signal: search=yes');
    const l = await get('/llms.txt');
    expect(l.headers.get('content-type')).toMatch(/^text\/markdown/);
    expect(l.headers.get('x-markdown-tokens')).toMatch(/^\d+$/);
  });

  it('serves llms-full.txt, index.md and ai.txt from the knowledge base', async () => {
    const full = await get('/llms-full.txt');
    expect(full.status).toBe(200);
    expect(await full.text()).toContain('Deaths inside versus outside psychiatric hospitals');
    const md = await get('/index.md');
    expect(md.headers.get('content-type')).toMatch(/^text\/markdown/);
    const ai = await get('/ai.txt');
    expect(await ai.text()).toContain('name: The 16-Bed Limit');
  });

  it('negotiates markdown on / only when asked, with Vary: Accept on both branches', async () => {
    const html = await get('/', { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' });
    expect(html.headers.get('content-type')).toMatch(/^text\/html/);
    expect(html.headers.get('vary')).toBe('Accept');
    const md = await get('/', { accept: 'text/markdown' });
    expect(md.headers.get('content-type')).toMatch(/^text\/markdown/);
    expect(md.headers.get('vary')).toBe('Accept');
    expect(await md.text()).toBe(await (await get('/index.md')).text());
  });

  it('does not answer unknown .md paths', async () => {
    expect((await get('/nope.md')).status).toBe(404);
    expect((await get('/admin.md')).status).toBe(404);
  });
});
