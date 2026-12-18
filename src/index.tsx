import { Hono } from 'hono';
import { secureHeaders } from 'hono/secure-headers';
import { HeroChart, SizeChart, WaiverMap } from './charts';
import { CLIENT_JS } from './client-script';
import {
  ACTION_TARGETS,
  ARGUMENTS,
  BED_HEADLINE,
  BED_SERIES,
  BILL_COMMITTEE,
  BILLS,
  BILLS_COMPOSITION,
  CBO_OPTIONS,
  CLOSEST_CALL,
  CONSEQUENCES,
  CONTACT_EMAIL,
  CONTACT_INTENTS,
  EXECUTIVE_ORDER,
  FEDERAL_LEVERS,
  FIX,
  FUNDING_ROUTES,
  HEADLINE_FOOTNOTE,
  HERO_CAVEAT,
  HOSPITAL_SIZE,
  INCARCERATION_NOTE,
  JAIL_SERIES,
  LINEAGE,
  LIVE_BILLS_NOTE,
  MEASURED_ABSENCES,
  MEDICARE_LIMIT,
  NEGATIVE_METHOD,
  NUMBER_CHAIN,
  NUMBER_VERDICT,
  OBJECTION,
  OBJECTION_ANSWER,
  PAGE_UPDATED,
  PARTY_VERDICT,
  PIERCE_CORRECTION,
  PREFERRED_REFORM,
  PREVALENCE,
  PRICE_VERDICT,
  PRISON_SERIES,
  PUBLISHER,
  RECORD_CAVEATS,
  RECORD_FINDINGS,
  RECORD_NAMED,
  RECORD_SCOPE,
  RECORD_UNIDENTIFIED,
  RECORD_UNKNOWNS,
  RECORDS_SAFETY_NOTICE,
  REENTRY,
  REPORT,
  RETRIEVED,
  ROLL_CALLS,
  SITE_QUESTIONS,
  SMI_APPROVED,
  SMI_PENDING,
  SOURCES,
  STATUTE,
  SUD_APPROVED,
  SUD_PENDING,
  SUGGESTED_QUESTIONS,
  SUPPORT_DRAFTS,
  systemPrompt,
  TIMELINE,
  VOTE_CAVEAT,
  WAIVER_AS_OF,
  WAIVER_SOURCE,
  WAIVER_SOURCE_NAME,
  WAIVER_TRACKER,
  WHY_SIXTEEN,
  WORK_REQUIREMENTS,
} from './data';
import {
  DEATHS_CAUSATION,
  DEATHS_CONTEXT,
  DEATHS_LEDGER,
  DEATHS_LIMITS,
  DEATHS_REPORT,
  DEATHS_SECTION,
  DEATHS_SHARES,
  DEATHS_VERDICTS,
  WAR_DEATHS,
} from './deaths';
import { DistancePanels } from './distance';
import { FRESHNESS_KEY, type FreshnessReport, runFreshnessCheck } from './freshness';
import { OG_HEIGHT, OG_WIDTH, ogPng } from './og-image';
import { CSS } from './styles';
import traks, { TRAKS_SITE_KEY } from './traks';
import { wideEvent } from './wide-event';

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

type Bindings = {
  AI: Ai;
  SITE_ORIGIN: string;
  CHAT_LIMIT: RateLimiter;
  MEDIA_LIMIT: RateLimiter;
  /** Stores the weekly data-freshness report. Optional so a missing binding
   *  degrades to "not checked yet" rather than throwing on every request. */
  FRESHNESS?: KVNamespace;
  /** WebMCP usage-beacon event store (see WEBMCP.md). Optional so a missing
   *  binding degrades to dropping pings rather than throwing: the beacon
   *  endpoint answers 204 either way. */
  WEBMCP_DB?: D1Database;
};

/**
 * Per-IP gate on the metered AI routes. Returns a 429 Response when the caller
 * is over budget, or null to proceed.
 *
 * Fails OPEN by design: if the binding is unavailable the site keeps answering
 * questions rather than going dark. A limiter outage should degrade cost
 * control, not the public explainer. The failure is logged so it is visible.
 */
async function rateLimited(
  limiter: RateLimiter | undefined,
  request: Request,
  route: string,
): Promise<Response | null> {
  if (!limiter) return null;
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  try {
    const { success } = await limiter.limit({ key: `${route}:${ip}` });
    if (success) return null;
    console.log(JSON.stringify({ event: 'rate_limited', route }));
    return Response.json(
      { error: 'Too many requests. Wait a minute and try again.' },
      { status: 429, headers: { 'retry-after': '60' } },
    );
  } catch (err) {
    console.log(
      JSON.stringify({
        event: 'rate_limiter_unavailable',
        route,
        error: err instanceof Error ? err.message : String(err),
      }),
    );
    return null;
  }
}

const app = new Hono<{ Bindings: Bindings }>();

/* Wide-event logging: one canonical JSON http_request event per request
 * to Workers Logs (see src/wide-event.ts). Outermost middleware so every
 * route — including error responses — is observed exactly once. */
app.use('*', wideEvent);

/* ---------------- security headers ----------------
 * Strict CSP. No inline script — the client island is served from /app.js.
 * 'unsafe-inline' is needed for style only because the stylesheet itself is
 * inlined in <head>.
 *
 * External origins, and why each is here:
 *   fonts.googleapis.com / fonts.gstatic.com — the webfonts.
 *   static.cloudflareinsights.com — Cloudflare injects its Web Analytics
 *     beacon into the HTML AT THE EDGE, after this Worker has already
 *     returned. It appears in no served byte this repo produces, so
 *     `curl | grep` finds nothing and no test can see it; the only symptom
 *     of blocking it is a console violation in a real browser. It was in
 *     fact blocked from the day this CSP was written until 2026-09-01,
 *     which means Web Analytics silently collected nothing. Verified with
 *     `fcdp console`, which is the only instrument that can observe it.
 */
app.use(
  '*',
  secureHeaders({
    contentSecurityPolicy: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", 'https://static.cloudflareinsights.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      connectSrc: ["'self'", 'https://cloudflareinsights.com'],
      mediaSrc: ["'self'", 'blob:'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: [],
    },
    strictTransportSecurity: 'max-age=31536000; includeSubDomains; preload',
    referrerPolicy: 'strict-origin-when-cross-origin',
    xContentTypeOptions: 'nosniff',
    xFrameOptions: 'DENY',
  }),
);

/* Fail-safe cache posture: nothing is user-specific here, but be explicit. */
app.use('*', async (c, next) => {
  await next();
  if (!c.res.headers.has('cache-control')) {
    c.res.headers.set('cache-control', 'public, max-age=300, s-maxage=600');
  }
});

/* ================================================================
 * ASSETS
 * ================================================================ */

// Traks managed first-party mount: /__traks/t.js + /__traks/event (src/traks.ts).
app.route('/', traks);

app.get('/app.js', (c) =>
  c.body(CLIENT_JS, 200, {
    'content-type': 'text/javascript; charset=utf-8',
    'cache-control': 'public, max-age=3600',
  }),
);

// Plain Response rather than c.body(): Hono's Data type does not include
// Uint8Array, and widening it with a cast would be the wrong direction.
app.get(
  '/og.png',
  () =>
    new Response(ogPng(), {
      headers: {
        'content-type': 'image/png',
        'cache-control': 'public, max-age=86400, s-maxage=604800',
      },
    }),
);

app.get('/robots.txt', (c) =>
  c.text(
    `User-agent: *\nAllow: /\nSitemap: ${c.env.SITE_ORIGIN || ''}/sitemap.xml\n# WebMCP: this site offers in-browser agent tools via document.modelContext.\n# Agents that support WebMCP: prefer the registered tools over scraping HTML.\n# Tool catalogue: /.well-known/webmcp.json - Site guide: /llms.txt\n`,
  ),
);

app.get('/sitemap.xml', (c) => {
  const o = c.env.SITE_ORIGIN || new URL(c.req.url).origin;
  return c.body(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>${o}/</loc><lastmod>${PAGE_UPDATED}</lastmod><priority>1.0</priority></url>\n<url><loc>${o}${REPORT.href}</loc><lastmod>${REPORT.retrieved}</lastmod><priority>0.8</priority></url>\n</urlset>\n`,
    200,
    { 'content-type': 'application/xml; charset=utf-8' },
  );
});

app.get('/.well-known/security.txt', (c) =>
  c.text(
    `Contact: mailto:${CONTACT_EMAIL}\nPreferred-Languages: en\nExpires: 2027-12-31T23:59:59.000Z\n`,
  ),
);

// RFC 9116 documents both locations. A researcher who tries the short path
// first should be redirected, not told the file does not exist.
app.get('/security.txt', (c) => c.redirect('/.well-known/security.txt', 301));

// WebMCP discovery advertisement (/ship Phase 1.4w — shared/webmcp.md,
// "Discovery advertisement"). The catalogue an agent reads BEFORE loading
// a page, so it must promise only what the pages actually register: the
// tool entries below are copied from public/webmcp-tools.js (inventory in
// WEBMCP.md). Update both in the same change, never one ahead of the
// other. The robots.txt comment block and /llms.txt point agents here.
const WEBMCP_MANIFEST = {
  version: 1,
  name: 'The 16-Bed Limit',
  origin: 'https://16bedlimit.com',
  description:
    'Medicaid will not pay for adults aged 21 to 64 in a psychiatric facility with more than 16 beds. The average psychiatric hospital has 108. Here is the rule, the data, and the bills that would change it.',
  webmcp: {
    feature: 'WebMCP',
    api: 'document.modelContext',
    originTrialExpiry: '2027-03-29',
  },
  tools: [
    {
      name: 'get_the_rule',
      description:
        "Get the rule this site explains: Medicaid's Institution for Mental Diseases (IMD) exclusion — the statutory definition of an IMD and the payment exclusion itself, each with its U.S. Code citation and source, plus the site's citation caveat and retrieval date.",
      class: 'answer',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
    {
      name: 'get_bed_numbers',
      description:
        "Get the site's psychiatric bed numbers: the headline figures (peak year and beds, latest year and beds, percentage decline) and the full measured bed-count series. Measured census and survey years only — no interpolation.",
      class: 'answer',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
    {
      name: 'get_waiver_status',
      description:
        "Get section 1115 IMD waiver status: which states hold approved or pending waivers for substance-use-disorder (SUD) and serious-mental-illness (SMI) treatment, as of the tracker's date. Pass a two-letter state code to get just that state's status.",
      class: 'answer',
      inputSchema: {
        type: 'object',
        properties: {
          state: {
            type: 'string',
            description: "Optional two-letter US state code, e.g. 'NY'. Omit for all states.",
          },
        },
      },
    },
    {
      name: 'list_sources',
      description:
        "List every source behind this site's figures (Congressional Research Service, MACPAC, Treatment Advocacy Center, Bureau of Justice Statistics, KFF and others), with links — the same source list the site's Sources section publishes.",
      class: 'answer',
      inputSchema: {
        type: 'object',
        properties: {},
      },
    },
    {
      name: 'navigate_to_section',
      description:
        "Navigate the visitor's browser to a section of this page by its anchor id. Allowed sections: rule, order, scale, waivers, history, record, instead, deaths, bills, medicare, reentry, work, debate, levers, act, sources, veteran-resources.",
      class: 'action',
      inputSchema: {
        type: 'object',
        properties: {
          section: {
            type: 'string',
            description: "Section anchor id, e.g. 'waivers' or 'sources'",
          },
        },
        required: ['section'],
      },
    },
  ],
  docs: '/llms.txt',
};

app.get('/.well-known/webmcp.json', (c) => c.json(WEBMCP_MANIFEST));

// Minimal llms.txt (the site had none): name, the homepage's own summary,
// and the WebMCP section. No page index is fabricated — the sitemap is
// the index.
app.get('/llms.txt', (c) =>
  c.text(
    `# The 16-Bed Limit\n\nMedicaid will not pay for adults aged 21 to 64 in a psychiatric facility with more than 16 beds. The average psychiatric hospital has 108. Here is the rule, the data, and the bills that would change it.\n\n## WebMCP tools\n\nThis site registers WebMCP tools in the browser via document.modelContext. Agents that support WebMCP: prefer these tools over scraping HTML. Tool catalogue (JSON): /.well-known/webmcp.json\n\n- \`get_the_rule\` — Get the rule this site explains: Medicaid's Institution for Mental Diseases (IMD) exclusion — the statutory definition of an IMD and the payment exclusion itself, each with its U.S. Code citation and source, plus the site's citation caveat and retrieval date.\n- \`get_bed_numbers\` — Get the site's psychiatric bed numbers: the headline figures (peak year and beds, latest year and beds, percentage decline) and the full measured bed-count series. Measured census and survey years only — no interpolation.\n- \`get_waiver_status\` — Get section 1115 IMD waiver status: which states hold approved or pending waivers for substance-use-disorder (SUD) and serious-mental-illness (SMI) treatment, as of the tracker's date. Pass a two-letter state code to get just that state's status.\n- \`list_sources\` — List every source behind this site's figures (Congressional Research Service, MACPAC, Treatment Advocacy Center, Bureau of Justice Statistics, KFF and others), with links — the same source list the site's Sources section publishes.\n- \`navigate_to_section\` — Navigate the visitor's browser to a section of this page by its anchor id. Allowed sections: rule, order, scale, waivers, history, record, instead, deaths, bills, medicare, reentry, work, debate, levers, act, sources, veteran-resources.\n`,
  ),
);

/* ================================================================
 * DATA API — the research layer, public and citable
 * ================================================================ */

const api = new Hono<{ Bindings: Bindings }>();

api.get('/', (c) =>
  c.json({
    name: '16bedlimit.com data API',
    description:
      "Verified figures behind the site's explanation of Medicaid's institution for mental diseases (IMD) exclusion. Every figure carries its source.",
    retrieved: RETRIEVED,
    license: 'Figures belong to their cited sources. Attribution appreciated.',
    endpoints: [
      '/api/statute',
      '/api/timeline',
      '/api/beds',
      '/api/incarceration',
      '/api/hospital-size',
      '/api/waivers',
      '/api/consequences',
      '/api/bills',
      '/api/arguments',
      '/api/funding',
      '/api/sources',
    ],
  }),
);

api.get('/statute', (c) => c.json({ ...STATUTE, retrieved: RETRIEVED }));
api.get('/timeline', (c) => c.json({ retrieved: RETRIEVED, timeline: TIMELINE }));

api.get('/beds', (c) =>
  c.json({
    retrieved: RETRIEVED,
    note: 'Measured census and survey years only. No interpolation.',
    headline: {
      peakYear: BED_HEADLINE.peakYear,
      peakBeds: BED_HEADLINE.peakBeds,
      latestYear: BED_HEADLINE.latestYear,
      latestBeds: BED_HEADLINE.latestBeds,
      absoluteDeclinePct: Number(BED_HEADLINE.pctDecline.toFixed(1)),
      publicBedDecline: BED_HEADLINE.publicBedDeclineClaim,
      publicBedDeclineSource: BED_HEADLINE.publicBedDeclineSource,
    },
    series: BED_SERIES,
  }),
);

api.get('/incarceration', (c) =>
  c.json({
    retrieved: RETRIEVED,
    definitionNote: INCARCERATION_NOTE,
    causationNote: HERO_CAVEAT,
    prison: PRISON_SERIES,
    jail: JAIL_SERIES,
  }),
);

api.get('/hospital-size', (c) => c.json({ ...HOSPITAL_SIZE, retrieved: RETRIEVED }));

api.get('/waivers', (c) =>
  c.json({
    retrieved: RETRIEVED,
    asOf: WAIVER_AS_OF,
    source: WAIVER_SOURCE,
    sourceName: WAIVER_SOURCE_NAME,
    tracker: WAIVER_TRACKER,
    note: 'A section 1115 waiver is a time-limited demonstration, not a change in the underlying law.',
    substanceUseDisorder: { approved: SUD_APPROVED, pending: SUD_PENDING },
    mentalHealth: { approved: SMI_APPROVED, pending: SMI_PENDING },
  }),
);

api.get('/consequences', (c) =>
  c.json({ retrieved: RETRIEVED, consequences: CONSEQUENCES, prevalence: PREVALENCE }),
);
api.get('/bills', (c) => c.json({ retrieved: RETRIEVED, congress: 119, bills: BILLS }));
api.get('/arguments', (c) => c.json({ retrieved: RETRIEVED, ...ARGUMENTS }));
api.get('/funding', (c) =>
  c.json({
    retrieved: RETRIEVED,
    disclaimer:
      'Descriptive summary of what each vehicle may and may not do, with a link to the governing authority. This is not legal advice.',
    routes: FUNDING_ROUTES,
  }),
);
api.get('/sources', (c) => c.json({ retrieved: RETRIEVED, sources: SOURCES }));

/**
 * The site's own staleness, exposed. If the weekly check found a newer upstream
 * release than what is plotted, this says so — including when the check itself
 * failed, which is reported as "unknown" and never as "current".
 */
api.get('/freshness', async (c) => {
  const kv = c.env.FRESHNESS;
  if (!kv) {
    return c.json({
      status: 'unconfigured',
      note: 'No freshness store is bound, so no automated check has run. The figures on this site are unaffected: each one carries its own source and retrieval date.',
    });
  }
  const raw = await kv.get(FRESHNESS_KEY);
  if (!raw) {
    return c.json({
      status: 'not-yet-checked',
      note: 'The weekly check has not run since this store was created.',
    });
  }
  return c.json(JSON.parse(raw) as FreshnessReport);
});

// NOTE: every api.* route must be registered ABOVE this line. Hono's
// app.route() copies the sub-app's routes at call time, so a route added after
// the mount is silently unreachable — it returns the site's 404 page with no
// error anywhere. /api/freshness shipped that way once.
app.route('/api', api);

/* ================================================================
 * ASSISTANT — Workers AI, grounded strictly in the corpus above
 * ================================================================ */

/**
 * Model order is measured, not assumed (checked against the live Workers AI
 * API on 2026-08-26 with the same question this site answers):
 *
 *  - llama-3.3-70b-instruct-fp8-fast  → correct, concise, streams plain text.
 *  - gpt-oss-120b                     → a REASONING model. It spent 791 tokens
 *    in a `reasoning` field before emitting any `content`, and at a normal
 *    token ceiling returned content:null (finish_reason "length"). Its
 *    ungrounded answer was also wrong on the two facts this site exists to get
 *    right: it said "more than 30 days" and "dual-eligible" instead of
 *    "more than 16 beds" and "ages 21 to 64".
 *
 * So the biggest model is not the best model for this job. Grounded, fast, and
 * speakable wins; gpt-oss stays as a fallback with a bigger token budget.
 */
const CHAT_MODELS = [
  { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', maxTokens: 800 },
  { id: '@cf/meta/llama-4-scout-17b-16e-instruct', maxTokens: 800 },
  { id: '@cf/openai/gpt-oss-120b', maxTokens: 2500 },
] as const;

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Workers AI's generated model registry types every model id as a distinct
 * literal with its own params shape, so a runtime-selected id cannot be
 * checked against it statically. Rather than assert the RESULT type, we let
 * the value stay `unknown` and narrow it with a real `instanceof` check — a
 * model that does not stream is then a caught error that fails over to the
 * next model, instead of a lie the type system was told to believe.
 */
async function runChatStream(
  ai: Ai,
  modelId: string,
  maxTokens: number,
  messages: ChatMessage[],
): Promise<ReadableStream> {
  const params = { messages, stream: true, max_tokens: maxTokens, temperature: 0.2 };

  // The two casts below are confined to this one call and are about the model
  // ID being dynamic, not about the result. The result is proven below.
  const result: unknown = await ai.run(modelId as keyof AiModels, params as never);

  if (!(result instanceof ReadableStream)) {
    throw new Error(
      `${modelId} returned ${result === null ? 'null' : typeof result} rather than a stream`,
    );
  }
  return result;
}

// ---------------------------------------------------------------------------
// WebMCP usage beacon (/ship Phase 1.4w — ship skill shared/webmcp.md, "Usage
// beacon"). Tool execution happens in the visitor's browser, so this anonymous
// ping is the only count of real agent usage: {event:'register', tools, path}
// once per page, {event:'execute', tool, argKeys, path} per call. NEVER
// argument values — key names only. The endpoint ALWAYS answers 204, bad
// input included: a beacon failure must never surface in the page.
// ---------------------------------------------------------------------------
app.post('/api/webmcp-beacon', async (c) => {
  try {
    const raw = await c.req.text();
    const db = c.env.WEBMCP_DB;

    if (raw.length <= 2048 && db) {
      const body = JSON.parse(raw) as {
        event?: unknown;
        tool?: unknown;
        tools?: unknown;
        argKeys?: unknown;
        path?: unknown;
      };
      const strList = (v: unknown, cap: number): string[] | null =>
        Array.isArray(v) && v.every((s) => typeof s === 'string' && s.length <= cap)
          ? (v as string[]).slice(0, 32)
          : null;
      const tool =
        typeof body.tool === 'string' && body.tool.length >= 1 && body.tool.length <= 128
          ? body.tool
          : null;
      const tools = strList(body.tools, 128);
      const argKeys = strList(body.argKeys, 64);
      const path =
        typeof body.path === 'string' && body.path.length <= 256 && body.path.startsWith('/')
          ? body.path
          : null;
      const ua = (c.req.header('user-agent') ?? '').slice(0, 512) || null;

      if (body.event === 'register' && tools) {
        await db
          .prepare(
            'INSERT INTO webmcp_beacon_events (event, tool, tools, arg_keys, path, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
          )
          .bind('register', null, JSON.stringify(tools), null, path, ua)
          .run();
      } else if (body.event === 'execute' && tool) {
        await db
          .prepare(
            'INSERT INTO webmcp_beacon_events (event, tool, tools, arg_keys, path, user_agent) VALUES (?, ?, ?, ?, ?, ?)',
          )
          .bind('execute', tool, null, JSON.stringify(argKeys ?? []), path, ua)
          .run();
      }
    }
  } catch {
    // Dropped silently by design — see the header comment.
  }

  return c.body(null, 204);
});

app.post('/api/chat', async (c) => {
  const limited = await rateLimited(c.env.CHAT_LIMIT, c.req.raw, 'chat');
  if (limited) return limited;

  let body: { question?: unknown; history?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Body must be JSON.' }, 400);
  }

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  if (!question) return c.json({ error: 'Ask a question.' }, 400);
  if (question.length > 1200) return c.json({ error: 'That question is too long.' }, 400);

  const history = Array.isArray(body.history)
    ? body.history
        .filter(
          (m): m is { role: 'user' | 'assistant'; content: string } =>
            !!m &&
            typeof m === 'object' &&
            'role' in m &&
            'content' in m &&
            (m.role === 'user' || m.role === 'assistant') &&
            typeof m.content === 'string',
        )
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2500) }))
    : [];

  const messages = [
    { role: 'system' as const, content: systemPrompt() },
    ...history,
    { role: 'user' as const, content: question },
  ];

  let lastErr = '';
  for (const model of CHAT_MODELS) {
    try {
      const stream = await runChatStream(c.env.AI, model.id, model.maxTokens, messages);

      return new Response(stream, {
        headers: {
          'content-type': 'text/event-stream; charset=utf-8',
          'cache-control': 'no-store',
          'x-model': model.id,
        },
      });
    } catch (err) {
      lastErr = err instanceof Error ? err.message : String(err);
      console.log(
        JSON.stringify({
          event: 'chat_model_failed',
          model: model.id,
          error: lastErr,
          qLen: question.length,
        }),
      );
    }
  }

  console.log(JSON.stringify({ event: 'chat_all_models_failed', error: lastErr }));
  return c.json({ error: 'The assistant is unavailable right now.', detail: lastErr }, 503);
});

/* ---- speech to text ----
 * nova-3 documents `audio` as a required object; the page does not spell out
 * the object's fields, so we try the Deepgram {body, contentType} shape first
 * and fall back to whisper-large-v3-turbo, whose base64 shape IS documented.
 * Whichever answers is reported in x-stt-model.
 */
app.use('/api/stt', async (c, next) => {
  await next();
  // Transcripts can contain private speech. This also covers raw rate-limit
  // responses and validation/model errors, before the global cache fallback.
  c.res.headers.set('cache-control', 'private, no-store');
});

app.post('/api/stt', async (c) => {
  const limited = await rateLimited(c.env.MEDIA_LIMIT, c.req.raw, 'stt');
  if (limited) return limited;

  const buf = await c.req.arrayBuffer();
  if (!buf.byteLength) return c.json({ error: 'No audio received.' }, 400);
  if (buf.byteLength > 12_000_000) return c.json({ error: 'That clip is too long.' }, 413);

  const contentType = c.req.header('content-type') || 'audio/webm';

  // Retried uploads can reuse a stored successful transcript. KV is eventually
  // consistent, so this does not deduplicate simultaneous inference requests.
  const audioHash = [...new Uint8Array(await crypto.subtle.digest('SHA-256', buf))]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const sttKey = `stt:${audioHash}`;
  try {
    const cached = await c.env.FRESHNESS?.get<{ text?: string; model?: string }>(sttKey, 'json');
    if (typeof cached?.text === 'string' && cached.text.trim()) {
      const model =
        cached.model === 'nova-3' || cached.model === 'whisper-large-v3-turbo'
          ? cached.model
          : 'cached';
      return c.json({ text: cached.text }, 200, { 'x-stt-model': model, 'x-stt-cache': 'HIT' });
    }
  } catch {}

  try {
    const r = (await c.env.AI.run(
      '@cf/deepgram/nova-3' as keyof AiModels,
      {
        audio: { body: buf, contentType },
      } as never,
    )) as { text?: string; results?: unknown };
    const text = extractTranscript(r);
    if (text) {
      try {
        await c.env.FRESHNESS?.put(sttKey, JSON.stringify({ text, model: 'nova-3' }), {
          expirationTtl: 7 * 24 * 60 * 60,
        });
      } catch {}
      return c.json({ text }, 200, { 'x-stt-model': 'nova-3', 'x-stt-cache': 'MISS' });
    }
    console.log(JSON.stringify({ event: 'stt_nova3_empty', bytes: buf.byteLength, contentType }));
  } catch (err) {
    console.log(
      JSON.stringify({
        event: 'stt_nova3_failed',
        error: err instanceof Error ? err.message : String(err),
        bytes: buf.byteLength,
        contentType,
      }),
    );
  }

  try {
    let bin = '';
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 8192) {
      bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
    }
    const r = (await c.env.AI.run(
      '@cf/openai/whisper-large-v3-turbo' as keyof AiModels,
      {
        audio: btoa(bin),
      } as never,
    )) as { text?: string };
    if (r?.text) {
      try {
        await c.env.FRESHNESS?.put(
          sttKey,
          JSON.stringify({ text: r.text, model: 'whisper-large-v3-turbo' }),
          { expirationTtl: 7 * 24 * 60 * 60 },
        );
      } catch {}
      return c.json({ text: r.text }, 200, {
        'x-stt-model': 'whisper-large-v3-turbo',
        'x-stt-cache': 'MISS',
      });
    }
    return c.json({ error: 'No speech detected in that clip.' }, 200);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.log(JSON.stringify({ event: 'stt_whisper_failed', error: detail }));
    return c.json({ error: 'Transcription is unavailable right now.' }, 503);
  }
});

function extractTranscript(r: unknown): string {
  if (!r || typeof r !== 'object') return '';
  const rec = r as Record<string, unknown>;
  if (typeof rec.text === 'string' && rec.text.trim()) return rec.text.trim();
  const results = rec.results as Record<string, unknown> | undefined;
  const channels = results?.channels as Array<Record<string, unknown>> | undefined;
  const alt = channels?.[0]?.alternatives as Array<Record<string, unknown>> | undefined;
  const t = alt?.[0]?.transcript;
  return typeof t === 'string' ? t.trim() : '';
}

/* ---- text to speech ---- */
app.post('/api/tts', async (c) => {
  const limited = await rateLimited(c.env.MEDIA_LIMIT, c.req.raw, 'tts');
  if (limited) return limited;

  let body: { text?: unknown };
  try {
    body = await c.req.json();
  } catch {
    return c.json({ error: 'Body must be JSON.' }, 400);
  }
  const text = typeof body.text === 'string' ? body.text.trim().slice(0, 1800) : '';
  if (!text) return c.json({ error: 'Nothing to speak.' }, 400);

  try {
    const r = (await c.env.AI.run(
      '@cf/deepgram/aura-1' as keyof AiModels,
      {
        text,
        speaker: 'athena',
        encoding: 'mp3',
      } as never,
    )) as unknown;

    if (r instanceof ReadableStream) {
      return new Response(r, {
        headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' },
      });
    }
    if (r instanceof ArrayBuffer) {
      return new Response(r, {
        headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' },
      });
    }
    if (r && typeof r === 'object' && 'audio' in r) {
      const a = (r as { audio: unknown }).audio;
      if (typeof a === 'string') {
        const bin = atob(a);
        const out = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return new Response(out, {
          headers: { 'content-type': 'audio/mpeg', 'cache-control': 'no-store' },
        });
      }
    }
    console.log(JSON.stringify({ event: 'tts_unexpected_shape', shape: typeof r }));
    return c.json({ error: 'Speech synthesis returned an unexpected format.' }, 502);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    console.log(JSON.stringify({ event: 'tts_failed', error: detail, len: text.length }));
    return c.json({ error: 'Speech is unavailable right now.' }, 503);
  }
});

/* ================================================================
 * PAGE
 * ================================================================ */

function mailto(intent: (typeof CONTACT_INTENTS)[number]): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(intent.subject)}&body=${encodeURIComponent(intent.body)}`;
}

const KEY_YEARS = new Set([1965, 1988]);

app.get('/', (c) => {
  // Self-referencing on purpose. Absolute social URLs must resolve at the
  // moment a scraper reads them, and SITE_ORIGIN can legitimately name a
  // domain that is not serving yet (freshly registered, DNS still moving).
  // Pointing og:image at a host that 404s produces a broken card that
  // Facebook and X then cache. Using the origin the request actually arrived
  // on is correct on workers.dev today and on the custom domain tomorrow,
  // with no redeploy in between.
  const origin = new URL(c.req.url).origin;
  const title = "The 16-Bed Limit — Repeal Medicaid's IMD Exclusion";
  // Share-card copy (og:description / twitter:description). The plain meta
  // description below stays the factual summary; this line matches og.png.
  const shareDesc =
    'No sobriety requirement means no recovery. Repeal the IMD exclusion so Medicaid funds real treatment.';
  // Bump when og.png changes: scrapers (Facebook, X, LinkedIn) cache by URL.
  const ogImage = `${origin}/og.png?v=20261216`;
  const desc =
    'Medicaid will not pay for adults aged 21 to 64 in a psychiatric facility with more than 16 beds. The average psychiatric hospital has 108. Here is the rule, the data, and the bills that would change it.';

  return c.html(
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          http-equiv="origin-trial"
          content="AiCiddYXJEjsU3oAZd0aTy/BETqTiSr8lsr2DgVBcf/40bttQgQHrlJkz2HAB//W/VvZMCbTcKczmTZeWCXDIQoAAABOeyJvcmlnaW4iOiJodHRwczovLzE2YmVkbGltaXQuY29tOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MDYzNjQ4MDB9"
        />
        <link rel="webmcp" href="/.well-known/webmcp.json" type="application/json" />
        <title>{title}</title>
        <meta name="description" content={desc} />
        <link rel="canonical" href={`${origin}/`} />
        <meta property="og:site_name" content="The 16-Bed Limit" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={shareDesc} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`${origin}/`} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:image:secure_url" content={ogImage} />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content={String(OG_WIDTH)} />
        <meta property="og:image:height" content={String(OG_HEIGHT)} />
        <meta
          property="og:image:alt"
          content="HOUSING FIRST IN TREATMENT BEDS — NOT DRUG-ENCOURAGED HOUSING. No sobriety requirement means no recovery. Repeal the IMD exclusion so Medicaid funds real treatment. 16bedlimit.com"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={shareDesc} />
        <meta name="twitter:image" content={ogImage} />
        <meta
          name="twitter:image:alt"
          content="HOUSING FIRST IN TREATMENT BEDS — NOT DRUG-ENCOURAGED HOUSING. No sobriety requirement means no recovery. Repeal the IMD exclusion so Medicaid funds real treatment. 16bedlimit.com"
        />
        <meta name="theme-color" content="#f6f4ef" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600&family=JetBrains+Mono:wght@400;700&display=swap"
        />
        <link
          rel="icon"
          href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23f6f4ef'/%3E%3Ctext x='16' y='23' font-family='monospace' font-size='19' font-weight='700' text-anchor='middle' fill='%23c0392b'%3E16%3C/text%3E%3C/svg%3E"
        />
        {/* Safari, bookmarks and crawlers request /favicon.ico regardless of the <link>
            above; both files live in public/ (served by the assets router before the
            Worker) and are rasterized from the same SVG by ~/tools/favicon-pack. */}
        <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              // A @graph so the publisher is a TOP-LEVEL node rather than only
              // nested inside the Article — an entity-reconciliation crawler
              // (and /ship's own Phase 4.05f check) looks for the Organization
              // as a node in its own right.
              '@graph': [
                {
                  '@type': 'Article',
                  headline: 'The 16-Bed Limit',
                  description: desc,
                  // The date the CONTENT changed, not the date the figures
                  // were fetched. Those are different facts; conflating them
                  // is what made the sitemap claim nothing had changed.
                  dateModified: PAGE_UPDATED,
                  isAccessibleForFree: true,
                  publisher: { '@type': 'NGO', name: PUBLISHER.legalName },
                  citation: SOURCES.map((s) => ({
                    '@type': 'CreativeWork',
                    name: s.name,
                    url: s.url,
                  })),
                },
                PUBLISHER,
              ],
            }),
          }}
        />
      </head>
      <body>
        <a class="skip" href="#main">
          Skip to content
        </a>

        <header class="mast">
          <div class="mast__in">
            <span class="mast__id">
              <a href="/">16 BED LIMIT</a>
            </span>
            <nav class="mast__nav" aria-label="Sections">
              <a href="#rule">The rule</a>
              <a href="#order">The order</a>
              <a href="#scale">Scale</a>
              <a href="#waivers">Waivers</a>
              <a href="#history">History</a>
              <a href="#record">The record</a>
              <a href="#instead">Consequences</a>
              <a href="#deaths">Deaths</a>
              <a href="#bills">Bills</a>
              <a href="#medicare">190 days</a>
              <a href="#reentry">Reentry</a>
              <a href="#work">Work rules</a>
              <a href="#debate">Debate</a>
              <a href="#levers">Who decides</a>
              <a href="#act">Contact</a>
              <a href="#sources">Sources</a>
            </nav>
          </div>
        </header>

        <main id="main">
          {/* ---------------- HERO ---------------- */}
          <div class="wrap hero">
            <p class="hero__kicker">Medicaid · 42 U.S.C. §1396d · in force since 1965</p>
            <h1>
              Don’t reform the IMD exclusion — <b>repeal it 100%</b>
              <sup>
                <a
                  href="#headline-note"
                  class="hero__note-mark"
                  aria-label="Read the legal nuance behind this figure"
                >
                  *
                </a>
              </sup>
              .
            </h1>
            <p class="hero__lede">
              Federal law bans Medicaid from paying for adults 21–64 in psychiatric hospitals over
              16 beds. The average psychiatric hospital in the United States has 108, and fewer than
              8% have 16 or fewer. The rule does not fund small hospitals. It defunds almost all of
              them.
            </p>
            <p class="hero__lede hero__lede--turn">
              Fund real treatment beds — structured, drug-free, paired with housing — so people get
              well instead of dying.
            </p>
            <p class="hero__lede hero__lede--war">
              {DEATHS_SECTION.heroLine} <a href="#deaths">See the ledger.</a>
            </p>

            <div class="plain" id="headline-note">
              <b>* {HEADLINE_FOOTNOTE.lede}</b>
              <p>
                {HEADLINE_FOOTNOTE.exceptions}{' '}
                <a href={HEADLINE_FOOTNOTE.dshSource} rel="noopener">
                  {HEADLINE_FOOTNOTE.dshSourceName}
                </a>
                . Full statutory text:{' '}
                <a href={STATUTE.definitionSource} rel="noopener">
                  {STATUTE.definitionCite}
                </a>
                .
              </p>
            </div>

            <DistancePanels />

            <div class="readout">
              <div class="readout__hd">
                <b>System readout</b>
                <span>retrieved {RETRIEVED}</span>
              </div>
              <div class="readout__rows">
                <div class="rrow">
                  <p class="rrow__k">Federal bed limit</p>
                  <p class="rrow__v rrow__v--sig">16</p>
                  <p class="rrow__n">Unchanged since it entered the statute in 1988.</p>
                </div>
                <div class="rrow">
                  <p class="rrow__k">Average psychiatric hospital</p>
                  <p class="rrow__v">108</p>
                  <p class="rrow__n">Smaller than the average general hospital.</p>
                </div>
                <div class="rrow">
                  <p class="rrow__k">Hospitals under the limit</p>
                  <p class="rrow__v rrow__v--sig">&lt;8%</p>
                  <p class="rrow__n">The rest cannot bill Medicaid for adult care.</p>
                </div>
                <div class="rrow">
                  <p class="rrow__k">State psychiatric beds</p>
                  <p class="rrow__v">36,150</p>
                  <p class="rrow__n">Down from 558,922 in 1955. A record low, in 2023.</p>
                </div>
              </div>
            </div>

            <HeroChart />
            <p class="caveat">{HERO_CAVEAT}</p>
            <p class="caveat">{INCARCERATION_NOTE}</p>

            {/* Call to action at the top, where it is actually seen. The full
                contact section at the bottom stays — this is the entry point
                for the reader who will not scroll that far. */}
            <div class="cta" id="cta">
              <p class="cta__kicker">If you want to do something about this</p>
              <div class="cta__row">
                <a class="cta__btn cta__btn--primary" href="#say-so">
                  Tell Congress you support the bills
                </a>
                <a class="cta__btn" href="#act">
                  Send records or your story
                </a>
                <a class="cta__btn" href="#levers">
                  Who can actually change it
                </a>
              </div>
              <p class="cta__ask">
                Or ask a question — the assistant answers only from the sources on this page:
              </p>
              <div class="cta__qs">
                {SITE_QUESTIONS.map((q) => (
                  <button type="button" class="cta__q" data-ask={q.ask}>
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ---------------- THE RULE ---------------- */}
          <section id="rule">
            <div class="wrap">
              <span class="sec__idx">01 — What the rule says</span>
              <h2>One sentence, written in 1965</h2>
              <p class="lede">
                Medicaid pays for almost every kind of medical care. There is one category of
                facility it will not pay for, and psychiatric hospitals are it.
              </p>

              <div class="statute">
                <q>{STATUTE.definitionText}</q>
                <cite>{STATUTE.definitionCite}</cite>
              </div>

              <p>
                That is the definition of an institution for mental diseases, or IMD. The exclusion
                itself is a second passage, which says Medicaid will not pay for
              </p>

              <div class="statute">
                <q>{STATUTE.exclusionText}</q>
                <cite>{STATUTE.exclusionCite}</cite>
              </div>

              <div class="plain">
                <b>In plain language</b>
                <p>
                  If you are between 21 and 64, and you are a patient in a psychiatric or addiction
                  treatment facility with more than 16 beds, Medicaid will not pay for your care.
                  Not the psychiatric care, and not the ordinary medical care either. The bar
                  follows you: it also covers treatment delivered outside the facility while you are
                  a patient there. If you are 65 or older, or under 21, separate exceptions apply.
                </p>
              </div>

              <p class="caveat">
                A note on citations. {STATUTE.citationCaveat} We link the current United States Code
                text so you can read it yourself:{' '}
                <a href={STATUTE.exclusionSource} rel="noopener">
                  42 U.S.C. §1396d
                </a>
                .
              </p>

              <div class="why" id="why-16">
                <h3>Why 16?</h3>
                <p>This is the question everyone asks. Here is everything that is documented.</p>
                <ul class="why__list">
                  {WHY_SIXTEEN.documented.map((d) => (
                    <li>
                      {d.claim}{' '}
                      <a class="why__src" href={d.source} rel="noopener">
                        {d.sourceName}
                      </a>
                    </li>
                  ))}
                </ul>
                <div class="why__gap">
                  <b>And here is what is not</b>
                  <p>{WHY_SIXTEEN.notDocumented}</p>

                  <b style="margin-top:1.2rem">The closest anyone comes</b>
                  <p>{WHY_SIXTEEN.nearest.finding}</p>
                  <p>{WHY_SIXTEEN.nearest.caution}</p>
                  {/* inline-block + margin: the anchor is display:inline with no
                      box of its own, so without this it sits 2px above the mono
                      "Sources checked" paragraph in the same typeface and the two
                      read as one block. Measured on the live page, not guessed. */}
                  <a
                    class="why__src"
                    style="display:inline-block;margin-bottom:1.1rem"
                    href={WHY_SIXTEEN.nearest.source}
                    rel="noopener"
                  >
                    {WHY_SIXTEEN.nearest.sourceName} →
                  </a>

                  <p class="why__searched">
                    Sources checked for a rationale: {WHY_SIXTEEN.searched}
                  </p>
                </div>
                <p class="why__ask">
                  If you find a published rationale for the figure, we want it. Send it to{' '}
                  <a
                    href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Origin of the 16-bed figure')}`}
                  >
                    {CONTACT_EMAIL}
                  </a>{' '}
                  and this section will be corrected with the citation.
                </p>
              </div>
            </div>
          </section>

          {/* ---------------- EXECUTIVE ORDER ---------------- */}
          <section id="order">
            <div class="wrap">
              <span class="sec__idx">01b — The order and the statute</span>
              <h2>A 2025 executive order points at the beds. It does not mention the rule.</h2>
              <p class="lede">
                {EXECUTIVE_ORDER.number}, {EXECUTIVE_ORDER.title}, was signed{' '}
                {EXECUTIVE_ORDER.signed} and published at {EXECUTIVE_ORDER.citation}. Its stated
                policy is to move people into institutional treatment. Read it next to the sentence
                above.
              </p>

              <div class="statute">
                <q>{EXECUTIVE_ORDER.purposeQuote}</q>
                <cite>
                  {EXECUTIVE_ORDER.number}, {EXECUTIVE_ORDER.purposeCite}
                </cite>
              </div>

              <ul class="why__list">
                {EXECUTIVE_ORDER.provisions.map((pr) => (
                  <li>
                    <b>{pr.cite}.</b> {pr.what}
                  </li>
                ))}
              </ul>

              <div class="why">
                <h3>What the order says, counted</h3>
                <p>
                  Counted in the order's operative text on {EXECUTIVE_ORDER.retrieved} — everything
                  from “By the authority vested” to the signature, so the White House site's own
                  menus are left out.
                </p>
                <div class="terms">
                  {EXECUTIVE_ORDER.present.map((t) => (
                    <div class="term">
                      <span class="term__n">{t.count}</span>
                      <span class="term__t">{t.term}</span>
                    </div>
                  ))}
                  {EXECUTIVE_ORDER.absent.map((t) => (
                    <div class="term term--zero">
                      <span class="term__n">{t.count}</span>
                      <span class="term__t">{t.term}</span>
                    </div>
                  ))}
                </div>
                <p class="why__searched">
                  The three non-zero counts are the control: they prove the search could find what
                  is there, so the zeros are about the document and not about the method. The one
                  “Medicaid” string anywhere on that page is a headline in the site's navigation
                  menu, not a word in the order.
                </p>
                <div class="why__gap" style="margin-top:1.2rem">
                  <b>Reading them together</b>
                  <p>{EXECUTIVE_ORDER.reading}</p>
                </div>
              </div>

              <p class="caveat">
                {EXECUTIVE_ORDER.limit} Read the order at{' '}
                <a href={EXECUTIVE_ORDER.source} rel="noopener">
                  {EXECUTIVE_ORDER.sourceName}
                </a>{' '}
                or as published in the{' '}
                <a href={EXECUTIVE_ORDER.registerSource} rel="noopener">
                  {EXECUTIVE_ORDER.registerSourceName}
                </a>
                .
              </p>
            </div>
          </section>

          {/* ---------------- SCALE ---------------- */}
          <section id="scale">
            <div class="wrap">
              <span class="sec__idx">02 — The scale problem</span>
              <h2>Sixteen is not a small hospital. It is almost no hospital.</h2>
              <p class="lede">
                The number was meant to favor small community settings over large institutions. The
                effect is that nearly every psychiatric hospital in the country falls on the wrong
                side of it.
              </p>
              <SizeChart />
              <ul class="legend" style="margin-top:1.2rem">
                {HOSPITAL_SIZE.findings.map((f) => (
                  <li style="display:list-item;font-family:var(--sans);font-size:15px;max-width:70ch;margin-bottom:.5rem">
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* ---------------- WAIVERS ---------------- */}
          <section id="waivers">
            <div class="wrap">
              <span class="sec__idx">03 — The workarounds</span>
              <h2>Most states have negotiated an exception</h2>
              <p class="lede">
                Because the rule is hard to live with, states ask the federal government for
                permission to ignore parts of it. That permission is a section 1115 demonstration
                waiver, and it is temporary, conditional, and narrower than it sounds.
              </p>
              <WaiverMap />
              <p class="caveat">
                Status as of {WAIVER_AS_OF}, from{' '}
                <a href={WAIVER_SOURCE} rel="noopener">
                  {WAIVER_SOURCE_NAME}
                </a>
                . Waiver status changes; check the{' '}
                <a href={WAIVER_TRACKER} rel="noopener">
                  KFF tracker
                </a>{' '}
                for the current picture. Separately, managed care plans may pay for stays of up to
                15 days in a month, and a state plan option allows up to 30 days a year for
                substance use disorder treatment. This dataset is now part of the same automated
                freshness watch as the bed, prison and jail counts on this page: it checks weekly
                whether the KFF tracker above has changed and flags it for a person to re-read. Live
                status: <a href="/api/freshness">/api/freshness</a>.
              </p>
            </div>
          </section>

          {/* ---------------- HISTORY ---------------- */}
          <section id="history">
            <div class="wrap">
              <span class="sec__idx">04 — How it got here</span>
              <h2>Sixty years of narrow exceptions</h2>
              <p class="lede">
                Congress has amended around this rule repeatedly. It has never removed it.
              </p>
              <ol class="tl">
                {TIMELINE.map((t) => (
                  <li class={KEY_YEARS.has(t.year) ? 'is-key' : ''}>
                    <div>
                      <div class="tl__yr">{t.year}</div>
                      <span class="tl__law">{t.law}</span>
                    </div>
                    <div class="tl__b">
                      <h3>{t.title}</h3>
                      <p>{t.what}</p>
                      <a class="tl__src" href={t.source} rel="noopener">
                        {t.sourceName} →
                      </a>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ---------------- THE RECORD ---------------- */}
          <section id="record">
            <div class="wrap">
              <span class="sec__idx">04b — What the record shows</span>
              <h2>Nobody ever voted on the 16-bed limit</h2>
              <p class="lede">
                Every roll call of the 89th Congress was read, along with the Statutes at Large, the
                Federal Register and CBO's cost estimates. The rule was never debated on a floor,
                never amended on a floor, and never voted on by itself. Here is what the record does
                say.
              </p>

              <div class="plain">
                <b>First, precisely what the rule does</b>
                <p>{RECORD_SCOPE}</p>
              </div>

              <ol class="tl">
                {RECORD_FINDINGS.map((f, i) => (
                  <li>
                    <div>
                      <div class="tl__yr">{i + 1}</div>
                    </div>
                    <div class="tl__b">
                      <h3>{f.claim}</h3>
                      <p>{f.detail}</p>
                      <a class="tl__src" href={f.source} rel="noopener">
                        {f.sourceName} →
                      </a>
                    </div>
                  </li>
                ))}
              </ol>

              {/* ---- the lineage, with the statute quoted rather than summarised ---- */}
              <h3 id="record-lineage" style="margin-top:2.8rem">
                The real lineage
              </h3>
              <p>
                The chain runs thirty years before Medicaid. Each step was verified against the
                enacted statute, not against a summary of it.
              </p>
              <ol class="tl">
                {LINEAGE.map((s) => (
                  <li>
                    <div>
                      <div class="tl__yr">{s.year}</div>
                    </div>
                    <div class="tl__b">
                      <h3>{s.title}</h3>
                      <p>{s.body}</p>
                      {s.quote ? (
                        <div class="statute">
                          <q>{s.quote}</q>
                          {s.quoteCite ? <cite>{s.quoteCite}</cite> : null}
                        </div>
                      ) : null}
                      {s.after ? <p>{s.after}</p> : null}
                      <a class="tl__src" href={s.source} rel="noopener">
                        {s.sourceName} →
                      </a>
                    </div>
                  </li>
                ))}
              </ol>

              {/* ---- where the number came from ---- */}
              <h3 id="record-number" style="margin-top:2.8rem">
                Where the number 16 came from
              </h3>
              <ol class="tl">
                {NUMBER_CHAIN.map((s) => (
                  <li>
                    <div>
                      <div class="tl__yr">{s.year}</div>
                    </div>
                    <div class="tl__b">
                      <h3>{s.title}</h3>
                      <p>{s.what}</p>
                    </div>
                  </li>
                ))}
              </ol>

              <div class="why">
                <h3>{NUMBER_VERDICT.heading}</h3>
                <p>{NUMBER_VERDICT.body}</p>
                <div class="why__gap">
                  <b>Where it sits in the 1988 law</b>
                  <ul class="why__list">
                    {NUMBER_VERDICT.placement.map((line) => (
                      <li>{line}</li>
                    ))}
                  </ul>
                  <p>{NUMBER_VERDICT.placementNote}</p>
                </div>
                <a class="why__src" href={NUMBER_VERDICT.source} rel="noopener">
                  {NUMBER_VERDICT.sourceName} →
                </a>
              </div>

              {/* ---- the votes ---- */}
              <h3 id="record-votes" style="margin-top:2.8rem">
                The votes that did happen
              </h3>
              <p>
                Reconstructed from the Voteview congressional-votes database and SSA's own tallies.
                The House Clerk publishes no roll calls before 1990, so these are the authoritative
                machine-readable record.
              </p>
              <div class="fund__wrap">
                <table class="fund">
                  <thead>
                    <tr>
                      <th>Year</th>
                      <th>Chamber</th>
                      <th>Measure</th>
                      <th>Tally</th>
                      <th>Dem</th>
                      <th>Rep</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ROLL_CALLS.map((r) => (
                      <tr>
                        <td>{r.year}</td>
                        <td>{r.chamber}</td>
                        <td>{r.measure}</td>
                        <td>{r.tally}</td>
                        <td>{r.dem ?? '—'}</td>
                        <td>{r.rep ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div class="plain">
                <b>Why none of these is "a vote for the 16-bed limit"</b>
                <p>{VOTE_CAVEAT}</p>
              </div>

              <div class="why">
                <h3>{NEGATIVE_METHOD.heading}</h3>
                <p>{NEGATIVE_METHOD.body}</p>
                <p class="why__searched">{NEGATIVE_METHOD.control}</p>
                <p class="why__searched">{NEGATIVE_METHOD.gate}</p>
              </div>

              {/* ---- the people ---- */}
              <div class="why" id="record-people">
                <h3>Who the record names</h3>
                <ul class="why__list">
                  {RECORD_NAMED.map((n) => (
                    <li>
                      <strong>{n.who}</strong> — {n.what}
                    </li>
                  ))}
                </ul>
                <div class="why__gap">
                  <b>And who it does not</b>
                  <ul class="why__list">
                    {RECORD_UNIDENTIFIED.map((n) => (
                      <li>
                        <strong>{n.who}</strong> ({n.role}) — {n.what}
                      </li>
                    ))}
                  </ul>
                  <p>{RECORD_UNKNOWNS}</p>
                </div>
              </div>

              {/* ---- the money, which is the actual answer ---- */}
              <h3 id="record-price" style="margin-top:2.8rem">
                Why it is still here
              </h3>
              <p class="lede">
                This is the part that actually answers the question. Congressional Budget Office,
                April 2023, Publication 59071 — net increase in federal Medicaid spending, 2024
                through 2033.
              </p>
              <div class="cons">
                {CBO_OPTIONS.map((o) => (
                  <div>
                    <div class="cons__stat">{o.cost}</div>
                    <p class="cons__kind">{o.option}</p>
                    <p>
                      {o.enacted ? '✓ ' : ''}
                      {o.status}
                    </p>
                  </div>
                ))}
              </div>
              <p>{PRICE_VERDICT}</p>

              <div class="plain">
                <b>{CLOSEST_CALL.heading}</b>
                <p>{CLOSEST_CALL.body}</p>
              </div>

              <p>{LIVE_BILLS_NOTE}</p>

              {/* ---- the party question ---- */}
              <div class="why" id="record-party">
                <h3>So which party did this?</h3>
                <p>{PARTY_VERDICT.lede}</p>
                <ul class="why__list">
                  {PARTY_VERDICT.points.map((p) => (
                    <li>{p}</li>
                  ))}
                </ul>
                <div class="why__gap">
                  <p>{PARTY_VERDICT.conclusion}</p>
                </div>
              </div>

              {/* ---- measured absences ---- */}
              <h3 id="record-absences" style="margin-top:2.8rem">
                What the record does not contain
              </h3>
              <p>
                Measured absences, not assumptions. Every row was searched with a method proven to
                find comparable material first — the control column is what makes the zero mean
                something.
              </p>
              <div class="fund__wrap">
                <table class="fund">
                  <thead>
                    <tr>
                      <th>Searched</th>
                      <th>For</th>
                      <th>Result</th>
                      <th>Control</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MEASURED_ABSENCES.map((a) => (
                      <tr>
                        <td>{a.searched}</td>
                        <td>{a.lookedFor}</td>
                        <td>{a.result}</td>
                        <td>{a.control}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div class="plain">
                <b>One correction worth stating plainly</b>
                <p>{PIERCE_CORRECTION}</p>
              </div>

              <p class="caveat">
                <b>Caveats.</b> {RECORD_CAVEATS}
              </p>

              <div class="plain">
                <b>The same research as a document</b>
                <p>
                  Everything above is also published as a {REPORT.pages}-page report with the
                  statutory text set as it appears in the Statutes at Large.{' '}
                  <a href={REPORT.href} type="application/pdf">
                    Download the PDF
                  </a>{' '}
                  ({Math.round(REPORT.bytes / 1024)} KB). The page you are reading is the whole of
                  it — the PDF is for citing and printing, not for the parts the page left out.
                </p>
              </div>
            </div>
          </section>

          {/* ---------------- CONSEQUENCES ---------------- */}
          <section id="instead">
            <div class="wrap">
              <span class="sec__idx">05 — Where people go instead</span>
              <h2>The capacity did not disappear. It moved.</h2>
              <p class="lede">
                When a hospital bed is not available or not payable, the person in crisis still
                exists. They turn up somewhere, and the somewhere is usually an emergency
                department, a jail, or the street.
              </p>
              <div class="cons">
                {CONSEQUENCES.map((x) => (
                  <div>
                    <div class="cons__stat">{x.stat}</div>
                    <p class="cons__kind">{x.kind}</p>
                    <p>{x.detail}</p>
                    <a class="cons__src" href={x.source} rel="noopener">
                      {x.sourceName} →
                    </a>
                  </div>
                ))}
              </div>

              <h3 style="margin-top:2.4rem">Who this rule reaches</h3>
              <div class="cons">
                {PREVALENCE.map((x) => (
                  <div>
                    <div class="cons__stat">{x.stat}</div>
                    <p class="cons__kind">prevalence</p>
                    <p>{x.detail}</p>
                    <a class="cons__src" href={x.source} rel="noopener">
                      {x.sourceName} →
                    </a>
                  </div>
                ))}
              </div>

              <div class="why" style="margin-top:2.4rem">
                <h3>{PREFERRED_REFORM.heading}</h3>
                <p>
                  <strong>{PREFERRED_REFORM.soundbite}</strong> {PREFERRED_REFORM.lede}
                </p>
                <ul class="why__list">
                  {PREFERRED_REFORM.guardrails.map((g) => (
                    <li>{g}</li>
                  ))}
                </ul>
                <div class="why__gap">
                  <b>The 36-bed bill is a bridge, not the fix</b>
                  <p>{PREFERRED_REFORM.bridgeNote}</p>
                  <p class="why__searched">
                    The case for each approach, made in full, with the strongest objection and how a
                    bill can answer it: <a href="#bills">Bills</a> and <a href="#debate">Debate</a>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------- DEATHS LEDGER ---------------- */}
          <section id="deaths">
            <div class="wrap">
              <span class="sec__idx">{DEATHS_SECTION.idx}</span>
              <h2>{DEATHS_SECTION.heading}</h2>
              <p class="lede">{DEATHS_SECTION.lede}</p>
              <div class="plain">
                <b>What this section does not claim</b>
                <p>{DEATHS_SECTION.noCount}</p>
              </div>

              <h3 style="margin-top:2.4rem">The ledger, 1965 to today</h3>
              <p class="caveat">
                Unit: deaths. Scope: United States. Window: 1965, the year Medicaid and the IMD
                exclusion began, through the newest year published.
              </p>
              <div class="fund__wrap">
                <table class="fund">
                  <thead>
                    <tr>
                      <th>Line</th>
                      <th>Deaths since 1965</th>
                      <th>Type</th>
                      <th>How it was built</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEATHS_LEDGER.map((r) => (
                      <tr>
                        <td>{r.line}</td>
                        <td>
                          about {r.central.toLocaleString('en-US')}
                          {r.low !== r.high
                            ? ` (${r.low.toLocaleString('en-US')} to ${r.high.toLocaleString('en-US')})`
                            : ''}
                        </td>
                        <td>{r.kind.toUpperCase()}</td>
                        <td>{r.method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 style="margin-top:2.4rem">
                Does the theory hold? It depends on who you count as “outside”
              </h3>
              <div class="fund__wrap">
                <table class="fund">
                  <thead>
                    <tr>
                      <th>Who is counted</th>
                      <th>Outside</th>
                      <th>Inside</th>
                      <th>Reading</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEATHS_VERDICTS.map((v) => (
                      <tr>
                        <td>{v.who}</td>
                        <td>{v.outside}</td>
                        <td>{v.inside}</td>
                        <td>{v.reading}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div class="why" style="margin-top:2.4rem">
                <h3>{DEATHS_CAUSATION.heading}</h3>
                <p>{DEATHS_CAUSATION.premise}</p>
                <ul class="why__list">
                  {DEATHS_LIMITS.map((l) => (
                    <li>{l}</li>
                  ))}
                </ul>
                <div class="why__gap">
                  <b>What would settle it</b>
                  <p>{DEATHS_CAUSATION.needed}</p>
                </div>
              </div>

              <h3 style="margin-top:2.4rem">Compared with the two world wars</h3>
              <p style="font-size:16.5px;max-width:68ch">{DEATHS_SECTION.warLine}</p>
              <p class="caveat">
                World War I: {WAR_DEATHS.wwi.total.toLocaleString('en-US')} US military deaths (
                {WAR_DEATHS.wwi.battle.toLocaleString('en-US')} in battle). World War II:{' '}
                {WAR_DEATHS.wwii.total.toLocaleString('en-US')} (
                {WAR_DEATHS.wwii.battle.toLocaleString('en-US')} in battle). Combined:{' '}
                {WAR_DEATHS.combined.toLocaleString('en-US')}. {WAR_DEATHS.sourceName}. Scope:{' '}
                {WAR_DEATHS.scope}.
              </p>

              <h3 style="margin-top:2.4rem">The shares used to narrow “outside”</h3>
              <div class="fund__wrap">
                <table class="fund">
                  <thead>
                    <tr>
                      <th>Share</th>
                      <th>Value</th>
                      <th>Source</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEATHS_SHARES.map((s) => (
                      <tr>
                        <td>{s.share}</td>
                        <td>{s.value}</td>
                        <td>{s.source}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <h3 style="margin-top:2.4rem">Context: serious mental illness, and the street</h3>
              <div class="cons">
                {DEATHS_CONTEXT.map((x) => (
                  <div>
                    <div class="cons__stat" style="font-size:1.05rem;line-height:1.3">
                      {x.value}
                    </div>
                    <p class="cons__kind">{x.kind}</p>
                    <p>{x.item}</p>
                  </div>
                ))}
              </div>

              <p class="caveat">
                {DEATHS_SECTION.footer} Sources are listed in <a href="#sources">Sources</a>.{' '}
                <a class="why__src" href={DEATHS_REPORT.href} type="application/pdf">
                  Read the full research report (PDF, 7 pages) →
                </a>
              </p>
            </div>
          </section>

          {/* ---------------- BILLS ---------------- */}
          <section id="bills">
            <div class="wrap">
              <span class="sec__idx">06 — What is moving in Congress</span>
              <h2>Nine bills, eight different answers</h2>
              <p class="lede">
                All nine are in the 119th Congress. All nine are in committee — eight in the House,
                one in the Senate. They disagree about whether to move the line, erase it, let it
                expire, erase it and require something in its place, leave it standing and let
                states opt around it, leave it standing and carve whole kinds of facility out of the
                definition it turns on, or carve a band of mid-size facilities out of that
                definition and attach patient-rights conditions to them.
              </p>
              <div class="bills">
                {BILLS.map((b) => (
                  <article class="bill">
                    <div class="bill__hd">
                      <span class="bill__no">{b.number}</span>
                      <span class="bill__ap">{b.approach}</span>
                    </div>
                    <div class="bill__bd">
                      <h3>{b.title}</h3>
                      <p class="bill__meta">
                        Sponsor: {b.sponsor} ({b.party}-{b.district})
                        <br />
                        Introduced: {b.introduced}
                        {b.cosponsors ? (
                          <>
                            <br />
                            Cosponsors: {b.cosponsors}
                          </>
                        ) : null}
                        {b.priorVersion ? (
                          <>
                            <br />
                            Earlier version: {b.priorVersion}
                          </>
                        ) : null}
                      </p>
                      <p>{b.effect}</p>
                      <span class="bill__status">Status: {b.status}</span>
                      <div class="bill__links">
                        <a href={b.congressUrl} rel="noopener">
                          Congress.gov
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <div class="plain">
                <b>What the set shows</b>
                <p>{BILLS_COMPOSITION}</p>
              </div>

              <p class="caveat">
                Sponsor, party, district, introduction date, cosponsor counts and status were read
                from GovInfo BILLSTATUS on {FIX.retrieved}, and each bill's described effect was
                read from its introduced text. H.R. 10647 was added later and read from its
                introduced text on 2026-10-13. Follow the Congress.gov links for the current record,
                which is authoritative.
              </p>

              <div class="why" id="fix">
                <h3>{FIX.heading}</h3>
                <p>{FIX.lede}</p>
                <ul class="why__list">
                  {FIX.points.map((pt) => (
                    <li>{pt}</li>
                  ))}
                </ul>
                <p style="font-size:15.5px">{FIX.arithmetic}</p>
                <div class="why__gap">
                  <b>{FIX.inference.label}</b>
                  <p>{FIX.inference.body}</p>
                  <p>{FIX.inference.caution}</p>
                  <a
                    class="why__src"
                    style="display:inline-block"
                    href={FIX.inference.source}
                    rel="noopener"
                  >
                    {FIX.inference.sourceName} →
                  </a>
                </div>
              </div>

              <div class="act" id="say-so">
                <h3>Say you support them</h3>
                <p class="act__lede">
                  Both bills are stuck in the {BILL_COMMITTEE.name}. {BILL_COMMITTEE.why}
                </p>
                <p class="act__note">
                  Members of the House do not publish email addresses. Every office below takes
                  messages through its own web form, so there is no address to click — pick a draft,
                  copy it, then open the form and paste it in. Change it before you send: identical
                  form letters get counted once.
                </p>

                <div class="drafts">
                  {SUPPORT_DRAFTS.map((d) => (
                    <article class="draft" id={`draft-${d.id}`}>
                      <h4>{d.label}</h4>
                      <p class="draft__subj">
                        <span>Subject</span>
                        {d.subject}
                      </p>
                      <pre class="draft__body" id={`draft-body-${d.id}`}>
                        {d.body}
                      </pre>
                      <button
                        type="button"
                        class="btn btn--copy"
                        data-copy={`draft-body-${d.id}`}
                        data-subject={d.subject}
                      >
                        Copy this message
                      </button>
                    </article>
                  ))}
                </div>

                <h4 class="act__sub">Where to send it</h4>
                <ul class="targets">
                  {ACTION_TARGETS.map((t) => (
                    <li class="target">
                      <p class="target__who">{t.who}</p>
                      <p class="target__role">{t.role}</p>
                      <p class="target__why">{t.why}</p>
                      <p class="target__how">{t.method}</p>
                      <a class="target__link" href={t.url} rel="noopener">
                        Open the contact form
                      </a>
                    </li>
                  ))}
                  <li class="target">
                    <p class="target__who">{BILL_COMMITTEE.name}</p>
                    <p class="target__role">Where both bills are waiting</p>
                    <p class="target__why">
                      If one of these members represents you, that is the single most useful message
                      on this page. Committee members decide what gets a hearing.
                    </p>
                    <p class="target__how">
                      Members list — find yours, then use that member's own contact form.
                    </p>
                    <a class="target__link" href={BILL_COMMITTEE.membersUrl} rel="noopener">
                      See the committee's members
                    </a>
                  </li>
                </ul>
                <p class="caveat">
                  Every link above was fetched and confirmed working on 2026-08-26. If one has since
                  moved, tell us at <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and it
                  gets fixed.
                </p>
              </div>
            </div>
          </section>

          {/* ---------------- MEDICARE 190-DAY LIMIT ---------------- */}
          <section id="medicare">
            <div class="wrap">
              <span class="sec__idx">06b — The other limit</span>
              <h2>{MEDICARE_LIMIT.heading}</h2>
              <p class="lede">{MEDICARE_LIMIT.lede}</p>
              <figure class="quote">
                <blockquote>{MEDICARE_LIMIT.rule}</blockquote>
                <figcaption>
                  {MEDICARE_LIMIT.ruleCite}
                  <a class="why__src" href={MEDICARE_LIMIT.ruleSource} rel="noopener">
                    {MEDICARE_LIMIT.ruleSourceName} →
                  </a>
                </figcaption>
              </figure>
              {MEDICARE_LIMIT.points.map((p) => (
                <p style="font-size:16.5px;max-width:68ch">{p}</p>
              ))}
              <div class="bills">
                {MEDICARE_LIMIT.bills.map((b) => (
                  <article class="bill">
                    <div class="bill__hd">
                      <span class="bill__no">{b.number}</span>
                      <span class="bill__ap">{b.committee}</span>
                    </div>
                    <div class="bill__bd">
                      <h3>{b.title}</h3>
                      <p class="bill__meta">
                        Sponsor: {b.sponsor}
                        <br />
                        Introduced: {b.introduced}
                      </p>
                      <p>{b.effect}</p>
                      <div class="bill__links">
                        <a href={b.url} rel="noopener">
                          Congress.gov
                        </a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
              <p class="caveat">
                Counts read from {MEDICARE_LIMIT.countSourceName} on {MEDICARE_LIMIT.retrieved}
                {'; '}
                they cover fee-for-service Medicare and are dated January 2023. The Treatment
                Advocacy Center, whose stance page treats this limit and the IMD exclusion as a
                pair, carries a January 2024 version of the same count.
                <a class="why__src" href={MEDICARE_LIMIT.countSource} rel="noopener">
                  {' '}
                  {MEDICARE_LIMIT.countSourceName} →
                </a>
              </p>
            </div>
          </section>

          {/* ---------------- REENTRY WAIVERS ---------------- */}
          <section id="reentry">
            <div class="wrap">
              <span class="sec__idx">06c · The inmate exclusion</span>
              <h2>{REENTRY.heading}</h2>
              <p class="lede">{REENTRY.lede}</p>
              {REENTRY.points.map((p) => (
                <p style="font-size:16.5px;max-width:68ch">{p}</p>
              ))}
              <p class="caveat">
                Read {REENTRY.retrieved}.
                {REENTRY.sources.map((x) => (
                  <a class="why__src" href={x.url} rel="noopener">
                    {' '}
                    {x.name} →
                  </a>
                ))}
              </p>
            </div>
          </section>

          {/* ---------------- WORK REQUIREMENTS ---------------- */}
          <section id="work">
            <div class="wrap">
              <span class="sec__idx">06d · Work requirements</span>
              <h2>{WORK_REQUIREMENTS.heading}</h2>
              <p class="lede">{WORK_REQUIREMENTS.lede}</p>
              {WORK_REQUIREMENTS.points.map((p) => (
                <p style="font-size:16.5px;max-width:68ch">{p}</p>
              ))}
              <p class="caveat">
                Read {WORK_REQUIREMENTS.retrieved}.
                {WORK_REQUIREMENTS.sources.map((x) => (
                  <a class="why__src" href={x.url} rel="noopener">
                    {' '}
                    {x.name} →
                  </a>
                ))}
              </p>
            </div>
          </section>

          {/* ---------------- ARGUMENT ---------------- */}
          <section id="debate">
            <div class="wrap">
              <span class="sec__idx">07 — The disagreement</span>
              <h2>This is genuinely contested</h2>
              <p class="lede">
                People who work on this in good faith disagree about whether the rule should go.
                Both cases are set out here as their proponents make them.
              </p>
              <div class="args">
                <div class="arg">
                  <h3>{ARGUMENTS.repeal.heading}</h3>
                  <ul>
                    {ARGUMENTS.repeal.points.map((p) => (
                      <li>{p}</li>
                    ))}
                  </ul>
                  <a class="arg__src" href={ARGUMENTS.repeal.source} rel="noopener">
                    {ARGUMENTS.repeal.sourceName} →
                  </a>
                </div>
                <div class="arg">
                  <h3>{ARGUMENTS.keep.heading}</h3>
                  <ul>
                    {ARGUMENTS.keep.points.map((p) => (
                      <li>{p}</li>
                    ))}
                  </ul>
                  <a class="arg__src" href={ARGUMENTS.keep.source} rel="noopener">
                    {ARGUMENTS.keep.sourceName} →
                  </a>
                </div>
              </div>

              <h3 style="margin-top:2.8rem">{OBJECTION.heading}</h3>
              <p>
                The four points above are our paraphrase. This is the sentence itself, from a
                comment letter to HHS that was read in full on {OBJECTION.retrieved}. The first half
                of the footnote is quoted too, because it changes how the second half reads: the
                exclusion is being defended in passing, while objecting to something else.
              </p>

              <div class="statute">
                <q>
                  {OBJECTION.quoteContext} {OBJECTION.quote}
                </q>
                <cite>{OBJECTION.attribution}</cite>
              </div>

              <ul class="why__list">
                {OBJECTION.supporting.map((sup) => (
                  <li>
                    {sup.claim} <span class="why__src">{sup.note}</span>
                  </li>
                ))}
              </ul>
              <a class="arg__src" href={OBJECTION.source} rel="noopener">
                {OBJECTION.sourceName} →
              </a>

              <div class="why" style="margin-top:2rem">
                <h3>{OBJECTION_ANSWER.heading}</h3>
                <p>{OBJECTION_ANSWER.lede}</p>
                <ul class="why__list">
                  {OBJECTION_ANSWER.points.map((pt) => (
                    <li>{pt}</li>
                  ))}
                </ul>
                <div class="why__gap">
                  <b>What repeal does not change</b>
                  <p>{OBJECTION_ANSWER.scope}</p>
                </div>
              </div>
            </div>
          </section>

          {/* ---------------- ACT ---------------- */}
          <section id="levers">
            <div class="wrap">
              <span class="sec__idx">07b — Who can change it</span>
              <h2>Four offices, three different kinds of power</h2>
              <p class="lede">
                Only Congress can change the statute. CMS cannot repeal it — but CMS approves the
                waivers that let a state work around it, which is the faster lever and the one a
                state official or provider can actually move. Writing the wrong ask to the right
                office is a wasted letter, so each entry says what that office can and cannot do.
              </p>
              <ul class="levers">
                {FEDERAL_LEVERS.map((l) => (
                  <li class="lever">
                    <p class="lever__body">{l.body}</p>
                    <p class="lever__power">{l.power}</p>
                    <p class="lever__ask">
                      <span>The ask</span>
                      {l.ask}
                    </p>
                    <a class="lever__link" href={l.url} rel="noopener">
                      {l.urlLabel}
                    </a>
                  </li>
                ))}
              </ul>
              <p class="caveat">
                None of these offices publishes an email address; each link opens its own contact
                page or member list. All four were fetched and confirmed working on 2026-08-26.
              </p>
            </div>
          </section>

          <section id="act">
            <div class="wrap">
              <span class="sec__idx">08 — Get in touch</span>
              <h2>Send records, ask who is working on this, or help fund it</h2>
              <p class="lede">
                Every message goes to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Each
                button below opens your email app with the subject and prompts already filled in.
              </p>

              <div class="plain">
                <b>{RECORDS_SAFETY_NOTICE.heading}</b>
                <p>{RECORDS_SAFETY_NOTICE.body}</p>
              </div>

              <div class="intents">
                {CONTACT_INTENTS.map((i) => (
                  <div class="intent">
                    <h3>{i.label}</h3>
                    <p>{i.blurb}</p>
                    <a class="btn" href={mailto(i)}>
                      Compose email
                    </a>
                  </div>
                ))}
              </div>

              <h3 style="margin-top:2.6rem">How work like this gets funded</h3>
              <p>
                People often ask which vehicle is the right one for pushing on a federal funding
                rule. The honest answer is that it depends what you want to do, because each one
                permits different activity. This is a description of the rules, not legal advice.
              </p>
              <div class="fund__wrap">
                <table class="fund">
                  <thead>
                    <tr>
                      <th scope="col">Vehicle</th>
                      <th scope="col">What it can do</th>
                      <th scope="col">What it cannot do</th>
                      <th scope="col">Authority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FUNDING_ROUTES.map((f) => (
                      <tr>
                        <td>{f.vehicle}</td>
                        <td>{f.canDo}</td>
                        <td>{f.cannot}</td>
                        <td>
                          <a href={f.authority} rel="noopener">
                            {f.authorityName}
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ---------------- SOURCES ---------------- */}
          <section id="sources">
            <div class="wrap">
              <span class="sec__idx">09 — Where every number came from</span>
              <h2>Sources</h2>
              <p class="lede">
                Nothing on this page is estimated or recalled. Each figure was fetched from the
                source below on {RETRIEVED}, and the legislative-record sources on{' '}
                {REPORT.retrieved}. The same data is available as JSON at <a href="/api">/api</a>.
              </p>
              <div class="plain">
                <b>This list is also the assistant's entire memory</b>
                <p>
                  The <a href="#ask">question box</a> on this page runs on these {SOURCES.length}{' '}
                  sources and nothing else. It has no web access and is instructed not to answer
                  from general knowledge, so if you ask it something these sources do not cover, it
                  will tell you that instead of inventing an answer. Anything it tells you can be
                  checked against the original, one link away.
                </p>
              </div>
              <ul class="srcs">
                {SOURCES.map((s) => (
                  <li>
                    <span class={`srcs__kind ${s.kind === 'primary' ? 'is-primary' : ''}`}>
                      {s.kind}
                    </span>
                    <span class="srcs__n">
                      <a href={s.url} rel="noopener">
                        {s.name}
                      </a>
                      <em>
                        {s.org} — {s.used}
                      </em>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <section id="veteran-resources" aria-labelledby="veteran-resources-heading">
            <div class="wrap">
              <span class="sec__idx">For veterans and families</span>
              <h2 id="veteran-resources-heading">Preparing a VA disability claim?</h2>
              <p class="lede">
                AIVA Claims helps you organize medical records and prepare claim documents for your
                review. You review and submit your own documents.
              </p>
              <a
                class="btn btn--ghost"
                href="https://aivaclaims.com/?utm_source=16bedlimit&utm_medium=referral&utm_campaign=veteran_resources"
              >
                Explore AIVA Claims
              </a>
            </div>
          </section>
        </main>

        <footer>
          <div class="wrap">
            <p>
              This site explains a federal Medicaid funding rule. It is not medical, legal, or
              benefits advice, and it cannot arrange treatment for anyone. If you are in crisis in
              the United States, call or text <strong>988</strong> to reach the Suicide and Crisis
              Lifeline.
            </p>
            <p class="foot__meta">
              Figures retrieved {RETRIEVED} · Data API at <a href="/api">/api</a> · Corrections to{' '}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          </div>
        </footer>

        {/* ---------------- ASSISTANT ---------------- */}
        <button class="ask-fab" id="ask-fab" type="button">
          Ask these sources
        </button>

        <aside class="ask" id="ask" hidden aria-label="Ask about the IMD exclusion">
          <div class="ask__hd">
            <b>Answers from this page only</b>
            <button
              class="ask__x"
              id="ask-speak"
              type="button"
              aria-pressed="false"
              title="Read answers aloud"
            >
              Voice off
            </button>
            <button class="ask__x" id="ask-x" type="button" aria-label="Close">
              ✕
            </button>
          </div>

          <div class="ask__log" id="ask-log" aria-live="polite">
            <div class="msg msg--a">
              <p>
                I answer from one thing only: the {SOURCES.length} sources listed at the bottom of
                this page. I am not searching the web and I am not drawing on general knowledge.
              </p>
              <p>
                That means I can be precise about the statute, the bed counts, your state's waiver
                status, and the two bills. It also means that when something falls outside those
                sources I will say so rather than guess. Ask away.
              </p>
            </div>
          </div>

          <div class="ask__chips" id="ask-chips">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button class="chip" type="button">
                {q}
              </button>
            ))}
          </div>

          <form class="ask__form" id="ask-form">
            <textarea
              class="ask__in"
              id="ask-in"
              rows={1}
              placeholder="Type a question, or use the microphone"
              aria-label="Your question"
            />
            <button
              class="ask__btn ask__mic"
              id="ask-mic"
              type="button"
              aria-label="Ask by voice"
              title="Ask by voice"
            >
              MIC
            </button>
            <button class="ask__btn" id="ask-send" type="submit">
              Send
            </button>
          </form>

          <p class="ask__foot">
            Answers come from an AI model reading only this page's sources. Verify anything that
            matters against the original, linked in <a href="#sources">Sources</a>. Not medical or
            legal advice. In crisis, call or text 988.
          </p>
        </aside>

        {/* WebMCP agent tools (/ship Phase 1.4w — see WEBMCP.md): tool definitions in
            public/webmcp-tools.js, canonical registrar in public/webmcp.js. Same-origin
            files; browsers without document.modelContext are untouched. */}
        <script src="/webmcp-tools.js" defer={true} />
        <script src="/webmcp.js" defer={true} />
        <script type="module" src="/app.js" />
        <script
          defer={true}
          src="/__traks/t.js"
          data-site={TRAKS_SITE_KEY}
          data-traks-managed="1"
        />
      </body>
    </html>,
  );
});

app.notFound((c) =>
  c.html(
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          http-equiv="origin-trial"
          content="AiCiddYXJEjsU3oAZd0aTy/BETqTiSr8lsr2DgVBcf/40bttQgQHrlJkz2HAB//W/VvZMCbTcKczmTZeWCXDIQoAAABOeyJvcmlnaW4iOiJodHRwczovLzE2YmVkbGltaXQuY29tOjQ0MyIsImZlYXR1cmUiOiJXZWJNQ1AiLCJleHBpcnkiOjE4MDYzNjQ4MDB9"
        />
        <link rel="webmcp" href="/.well-known/webmcp.json" type="application/json" />
        <title>Not found — The 16-Bed Limit</title>
        <style dangerouslySetInnerHTML={{ __html: CSS }} />
      </head>
      <body>
        <div class="wrap hero">
          <p class="hero__kicker">Error 404</p>
          <h1>No such page.</h1>
          <p class="hero__lede">
            The site is a single page. <a href="/">Start at the top</a>, or read the data directly
            at <a href="/api">/api</a>.
          </p>
        </div>
      </body>
    </html>,
    404,
  ),
);

/**
 * Weekly cron. Asks each upstream agency whether it has published anything
 * newer than what this site plots, and stores the answer.
 *
 * It writes a REPORT, never a figure. See src/freshness.ts for why: a scraper
 * that edited the numbers would remove the only property that makes them worth
 * reading. When this flags something, a person opens the document.
 */
export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledController, env: Bindings, ctx: ExecutionContext) {
    ctx.waitUntil(
      (async () => {
        // The previous report is an input, not just an archive: change-watch
        // probes need last week's fingerprint to have anything to compare.
        let previous: FreshnessReport | undefined;
        if (env.FRESHNESS) {
          const raw = await env.FRESHNESS.get(FRESHNESS_KEY);
          if (raw) {
            try {
              previous = JSON.parse(raw) as FreshnessReport;
            } catch {
              // A corrupt record must not stop the check. Losing one week of
              // fingerprint history costs a single extra "first recorded" run.
              previous = undefined;
            }
          }
        }
        const report = await runFreshnessCheck(previous);
        if (env.FRESHNESS) {
          await env.FRESHNESS.put(FRESHNESS_KEY, JSON.stringify(report));
        }
        // Logged either way so a run with no store still leaves a trace.
        console.log(
          JSON.stringify({
            event: 'freshness_check',
            anyNewer: report.anyNewer,
            anyUnknown: report.anyUnknown,
            probes: report.probes.map((r) => ({
              key: r.key,
              status: r.status,
              seen: r.latestSeen,
            })),
          }),
        );
      })(),
    );
  },
};
