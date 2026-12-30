import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DATA_THROUGH } from './data';
import {
  extractPublicationYears,
  type FreshnessReport,
  fingerprint,
  PROBES,
  type ProbeResult,
  runFreshnessCheck,
} from './freshness';

const fixture = (name: string): string =>
  readFileSync(join(__dirname, '__fixtures__', 'freshness', name), 'utf8');

describe('extractPublicationYears', () => {
  /**
   * The regression this file exists for. On 2026-08-26 a whole-page regex
   * reported a 2025 jail release, because it matched from the title
   * "Jails Report Series: 2024 Preliminary Data Release" across into the
   * neighbouring "Date Published December 2025" field. That page is captured
   * verbatim here, so the false positive can never come back silently.
   */
  it('does not mistake a December 2025 publish date for a 2025 data year', () => {
    const html = fixture('bjs-jails-list.html');
    expect(html).toContain('December 2025'); // the trap is really in the fixture
    expect(extractPublicationYears(html)).not.toContain(2025);
  });

  it('reads the real jail data years off BJS list titles', () => {
    const years = extractPublicationYears(fixture('bjs-jails-list.html'));
    expect(years).toContain(2024); // Jails Report Series: 2024 Preliminary Data Release
    expect(years).toContain(2023); // Jail Inmates in 2023 – Statistical Tables
    expect(Math.max(...years)).toBe(2024);
  });

  it('reads the real prison data years and finds nothing past 2023', () => {
    const years = extractPublicationYears(fixture('bjs-prisons-list.html'));
    expect(years.length).toBeGreaterThan(0);
    expect(Math.max(...years)).toBe(DATA_THROUGH.prison);
  });

  it('returns an empty list rather than guessing when a page has no titles', () => {
    expect(extractPublicationYears('<html><body>no links here, just 2026</body></html>')).toEqual(
      [],
    );
  });

  it('ignores years beyond next year, which are typos not releases', () => {
    const html = '<a href="/library/publications/x">Jail Inmates in 2099 – Statistical Tables</a>';
    expect(extractPublicationYears(html)).toEqual([]);
  });
});

describe('probe configuration', () => {
  it('each probe agrees with the year the site actually plots', () => {
    for (const p of PROBES) {
      expect(p.plotted).toBe(DATA_THROUGH[p.key]);
    }
  });

  it('probes point at agency list pages, never at constructed deep links', () => {
    for (const p of PROBES) {
      expect(p.listUrl).toMatch(/^https:\/\//);
      expect(p.listUrl).not.toMatch(/\d{4}-preliminary/); // a guessed year path
    }
  });

  it('covers every series the chart draws, plus the waiver dataset', () => {
    expect(new Set(PROBES.map((p) => p.key))).toEqual(
      new Set(['beds', 'prison', 'jail', 'waivers']),
    );
  });
});

describe('fingerprint (change-watch)', () => {
  /**
   * The property the whole change-watch mode rests on. Measured against the
   * real TAC page: three fetches, differing raw bytes, identical fingerprint.
   * If this stops holding, the watch fires every week and means nothing.
   */
  it('ignores markup and volatile tokens', () => {
    const a =
      '<html><body><p>State beds 36,150</p><script>var n="deadbeefdeadbeef1234";</script></body></html>';
    const b =
      '<html><body>  <p>State   beds 36,150</p><script>var n="cafebabecafebabe9999";</script>  </body></html>';
    expect(fingerprint(a)).toBe(fingerprint(b));
  });

  it('changes when the visible text actually changes', () => {
    expect(fingerprint('<p>State beds 36,150</p>')).not.toBe(
      fingerprint('<p>State beds 35,000</p>'),
    );
  });

  it('is stable across repeated calls', () => {
    const html = '<p>Overview of State Hospital Systems</p>';
    expect(fingerprint(html)).toBe(fingerprint(html));
  });
});

describe('probe modes', () => {
  it('uses change-watch only where the source publishes no dated titles', () => {
    const changeWatchKeys = new Set(['beds', 'waivers']);
    for (const p of PROBES) {
      expect(p.mode).toBe(changeWatchKeys.has(p.key) ? 'change-watch' : 'year-list');
    }
  });

  it("the beds source really does lack dated titles, which is why it's change-watch", () => {
    expect(extractPublicationYears(fixture('tac-state-beds.html'))).toEqual([]);
  });
});

describe('change-watch across a failed fetch', () => {
  /**
   * The regression: a change-watch probe that failed returned no hash, that
   * report replaced the stored one, and the next successful run found no
   * earlier fingerprint, said "First fingerprint recorded" with status
   * unchanged, and so swallowed a real change at the source. A failure must
   * carry the last known hash forward while still reporting 'unknown'.
   */
  type Step = { status: number; body?: string } | Error;

  const byKey = (report: FreshnessReport, key: string): ProbeResult => {
    const r = report.probes.find((p) => p.key === key);
    if (r === undefined) throw new Error(`no probe ${key}`);
    return r;
  };

  /** Stub fetch so the beds URL answers with `beds`, every other source with 200. */
  const stubFetch = (beds: Step): void => {
    const bedsUrl = PROBES.find((p) => p.key === 'beds')?.listUrl;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input.toString();
        if (url !== bedsUrl) return new Response('<p>other source</p>', { status: 200 });
        if (beds instanceof Error) throw beds;
        return new Response(beds.body ?? '', { status: beds.status });
      }),
    );
  };

  const run = async (beds: Step, previous?: FreshnessReport): Promise<FreshnessReport> => {
    stubFetch(beds);
    return runFreshnessCheck(previous);
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('keeps the last hash through an HTTP error and reports the change afterwards', async () => {
    const first = await run({ status: 200, body: 'old beds text' });
    const oldHash = fingerprint('old beds text');
    expect(byKey(first, 'beds').hash).toBe(oldHash);

    const failed = await run({ status: 503 }, first);
    const bedsFailed = byKey(failed, 'beds');
    expect(bedsFailed.status).toBe('unknown');
    expect(bedsFailed.hash).toBe(oldHash);
    expect(bedsFailed.note).toContain('HTTP 503');
    expect(failed.anyUnknown).toBe(true);

    const after = await run({ status: 200, body: 'NEW beds text' }, failed);
    const bedsAfter = byKey(after, 'beds');
    expect(bedsAfter.status).toBe('source-changed');
    expect(bedsAfter.hash).toBe(fingerprint('NEW beds text'));
    expect(after.anyNewer).toBe(true);
  });

  it('keeps the last hash through a thrown fetch, such as a timeout', async () => {
    const first = await run({ status: 200, body: 'old beds text' });
    const oldHash = fingerprint('old beds text');

    const timeout = new Error('The operation was aborted due to timeout');
    timeout.name = 'TimeoutError';
    const failed = await run(timeout, first);
    const bedsFailed = byKey(failed, 'beds');
    expect(bedsFailed.status).toBe('unknown');
    expect(bedsFailed.hash).toBe(oldHash);
    expect(bedsFailed.note).toContain('Check failed');

    const after = await run({ status: 200, body: 'NEW beds text' }, failed);
    expect(byKey(after, 'beds').status).toBe('source-changed');
  });

  it('keeps the last hash through two failures in a row', async () => {
    const first = await run({ status: 200, body: 'old beds text' });
    const oldHash = fingerprint('old beds text');

    const fail1 = await run({ status: 503 }, first);
    const fail2 = await run(new Error('network down'), fail1);
    expect(byKey(fail2, 'beds').status).toBe('unknown');
    expect(byKey(fail2, 'beds').hash).toBe(oldHash);

    const changed = await run({ status: 200, body: 'NEW beds text' }, fail2);
    expect(byKey(changed, 'beds').status).toBe('source-changed');

    // And an unchanged page after the same two failures still reads unchanged,
    // not as a first fingerprint.
    const same = await run({ status: 200, body: 'old beds text' }, fail2);
    expect(byKey(same, 'beds').status).toBe('unchanged');
    expect(byKey(same, 'beds').note).toBe('Page text is unchanged since the last check.');
  });

  it('still records a first fingerprint on a genuine first run', async () => {
    const failedFirst = await run({ status: 503 });
    expect(byKey(failedFirst, 'beds').status).toBe('unknown');
    expect(byKey(failedFirst, 'beds').hash).toBeUndefined();

    const first = await run({ status: 200, body: 'old beds text' }, failedFirst);
    expect(byKey(first, 'beds').status).toBe('unchanged');
    expect(byKey(first, 'beds').note).toMatch(/^First fingerprint recorded/);
  });

  it('leaves year-list probes without a hash when they fail', async () => {
    const previous: FreshnessReport = {
      checkedAt: '2026-12-01T00:00:00.000Z',
      anyNewer: false,
      anyUnknown: false,
      probes: PROBES.map((p) => ({
        key: p.key,
        label: p.label,
        listUrl: p.listUrl,
        plotted: p.plotted,
        latestSeen: null,
        hash: 'deadbeef-1',
        status: 'unchanged',
        note: '',
      })),
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('', { status: 503 })),
    );
    const report = await runFreshnessCheck(previous);
    for (const key of ['prison', 'jail']) {
      expect(byKey(report, key).status).toBe('unknown');
      expect(byKey(report, key).hash).toBeUndefined();
    }
    for (const key of ['beds', 'waivers']) {
      expect(byKey(report, key).hash).toBe('deadbeef-1');
    }
  });
});
