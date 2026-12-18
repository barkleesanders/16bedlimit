import { existsSync, statSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { buildKnowledgeBase, SOURCES } from './data';
import {
  combinedCeiling,
  DEATHS_LEDGER,
  DEATHS_LIMITS,
  DEATHS_REPORT,
  DEATHS_SECTION,
  DEATHS_SOURCES,
  DEATHS_VERDICTS,
  NARROW_OUTSIDE,
  outsideToInsideRatio,
  WAR_DEATHS,
} from './deaths';
import worker from './index';

type Env = Parameters<typeof worker.scheduled>[1];

const env = (() => {
  const limiter = { limit: vi.fn(async () => ({ success: true })) };
  // SAFETY: GET / reads no bindings; stubs only satisfy the type.
  return {
    AI: { run: vi.fn() } as unknown as Ai,
    FRESHNESS: { get: vi.fn(async () => null), put: vi.fn() } as unknown as KVNamespace,
    MEDIA_LIMIT: limiter,
    CHAT_LIMIT: limiter,
    SITE_ORIGIN: 'https://16bedlimit.com',
  } satisfies Env;
})();

const row = (id: string) => {
  const r = DEATHS_LEDGER.find((x) => x.id === id);
  if (!r) throw new Error(`ledger row ${id} missing`);
  return r;
};

describe('deaths ledger arithmetic', () => {
  it('combined = suicides + overdoses - the double-counted overlap', () => {
    expect(combinedCeiling()).toBe(row('combined').central);
    expect(row('suicide').central + row('overdose').central - row('overlap').central).toBe(3538399);
  });

  it('the overlap is the 5.6% suicide share of the overdose line, rounded', () => {
    expect(Math.round(row('overdose').central * 0.056)).toBe(row('overlap').central);
  });

  it('the war totals add up', () => {
    expect(WAR_DEATHS.wwi.total + WAR_DEATHS.wwii.total).toBe(WAR_DEATHS.combined);
    expect(WAR_DEATHS.combined).toBe(521915);
  });

  it('the 6.8x war comparison and the 6-to-16x inside comparison match the rows', () => {
    expect(combinedCeiling() / WAR_DEATHS.combined).toBeCloseTo(6.78, 2);
    const { low, high } = outsideToInsideRatio();
    expect(Math.round(low)).toBe(6);
    expect(Math.round(high)).toBe(16);
    expect(DEATHS_VERDICTS[0]?.reading).toContain('6 to 16 times');
    expect(DEATHS_SECTION.lede).toContain('6 to 16 times');
  });

  it('every row is ordered low <= central <= high', () => {
    for (const r of DEATHS_LEDGER) {
      expect(r.low).toBeLessThanOrEqual(r.central);
      expect(r.central).toBeLessThanOrEqual(r.high);
    }
  });

  it('the psychotic-disorder-only range overlaps the inside range, as the page says', () => {
    const outsideLow = NARROW_OUTSIDE.suicideLow + NARROW_OUTSIDE.overdoseLow;
    const outsideHigh = NARROW_OUTSIDE.suicideHigh + NARROW_OUTSIDE.overdoseHigh;
    const inside = row('inside');
    expect(outsideLow).toBe(247780);
    expect(outsideHigh).toBeGreaterThan(581000);
    expect(outsideLow).toBeLessThan(inside.high);
    expect(outsideHigh).toBeGreaterThan(inside.low);
    expect(outsideLow / WAR_DEATHS.combined).toBeCloseTo(0.47, 2);
    expect(outsideHigh / WAR_DEATHS.combined).toBeCloseTo(1.11, 1);
    expect(DEATHS_VERDICTS[2]?.holds).toBe('cannot-be-shown');
  });
});

describe('deaths ledger honesty', () => {
  it('the inside-hospital line is labelled modeled, never counted', () => {
    expect(row('inside').kind).toBe('modeled');
    expect(row('inside').method).toContain('NIMH');
  });

  it('every row carries a type and a method', () => {
    for (const r of DEATHS_LEDGER) {
      expect(['counted', 'modeled', 'derived', 'mixed']).toContain(r.kind);
      expect(r.method.length).toBeGreaterThan(40);
    }
  });

  it('never claims a count of deaths caused by the exclusion', () => {
    expect(DEATHS_SECTION.noCount).toContain('No agency or study has counted deaths caused by');
    const all = [
      DEATHS_SECTION.lede,
      DEATHS_SECTION.noCount,
      DEATHS_SECTION.warLine,
      ...DEATHS_LEDGER.map((r) => r.method),
      ...DEATHS_VERDICTS.map((v) => v.reading),
    ].join(' ');
    expect(all).not.toMatch(/deaths caused by the (IMD )?exclusion (is|was|were|number)/i);
    expect(all).toContain('ceiling');
  });

  it('states the limits a reader needs: fentanyl timing, treatment history, no years-lost figure', () => {
    const limits = DEATHS_LIMITS.join(' ');
    expect(limits).toContain('fentanyl');
    expect(limits).toContain('9.4%');
    expect(limits).toContain('years-of-life');
  });
});

describe('deaths ledger sources', () => {
  it('every added source is https, unique, and present in SOURCES', () => {
    const urls = DEATHS_SOURCES.map((s) => s.url);
    expect(new Set(urls).size).toBe(urls.length);
    for (const s of DEATHS_SOURCES) {
      expect(s.url).toMatch(/^https:\/\/\S+$/);
      expect(SOURCES.some((x) => x.url === s.url)).toBe(true);
    }
  });

  it('does not cite Wikipedia', () => {
    for (const s of DEATHS_SOURCES) expect(s.url).not.toContain('wikipedia.org');
  });
});

describe('the ask-box knowledge base', () => {
  it('carries the ledger, its labels and its limits', () => {
    const kb = buildKnowledgeBase();
    expect(kb).toContain('Deaths inside versus outside psychiatric hospitals');
    expect(kb).toContain('3,538,399');
    expect(kb).toContain('MODELED');
    expect(kb).toContain('LIMIT:');
  });
});

const html_has_report_link = (html: string) => {
  // The asset is served from public/ by Wrangler's assets binding, not by the Worker,
  // so the test checks the file exists on disk and the page links to exactly that path.
  const onDisk = `public${DEATHS_REPORT.href}`;
  return (
    html.includes(`href="${DEATHS_REPORT.href}"`) &&
    existsSync(onDisk) &&
    statSync(onDisk).size > 100_000
  );
};

describe('the page as served', () => {
  it('renders the deaths section, its nav link and the new headline', async () => {
    const res = await worker.fetch(new Request('https://16bedlimit.com/'), env);
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('<section id="deaths">');
    expect(html).toContain('<a href="#deaths">Deaths</a>');
    expect(html).toContain('3,538,399');
    expect(html).toContain('MODELED');
    expect(html).toContain('Don’t reform the IMD exclusion');
    expect(html).toContain('repeal it 100%');
  });

  it('puts the world-war comparison in the hero, and the arithmetic behind it holds', async () => {
    const res = await worker.fetch(new Request('https://16bedlimit.com/'), env);
    const html = await res.text();
    expect(html).toContain('class="hero__lede hero__lede--war"');
    expect(html).toContain('nearly 7 times the US military dead of World War I and World War II');
    expect(html).toContain('are estimated at about one World War II');
    expect(html).toContain('has never been measured');
    // "nearly 7 times" = 3,538,399 / 521,915; "about one WWII" = central inside 395,384 / 405,399.
    expect(combinedCeiling() / WAR_DEATHS.combined).toBeGreaterThan(6.5);
    expect(combinedCeiling() / WAR_DEATHS.combined).toBeLessThan(7);
    expect(row('inside').central / WAR_DEATHS.wwii.total).toBeCloseTo(0.98, 1);
    expect(DEATHS_SECTION.heroLine).toContain('never been measured');
  });

  it('serves the research report PDF the section links to', async () => {
    expect(
      html_has_report_link(
        await (await worker.fetch(new Request('https://16bedlimit.com/'), env)).text(),
      ),
    ).toBe(true);
  });

  it('does not say "most hospitals have 108 beds": 108 is the average, under 8% are at the limit', async () => {
    const res = await worker.fetch(new Request('https://16bedlimit.com/'), env);
    const html = await res.text();
    expect(html).not.toMatch(/most (are|have) 108/i);
    expect(html).toContain('The average psychiatric hospital in the United States has 108');
    expect(html).toContain('fewer than 8% have 16 or fewer');
  });
});
