/**
 * Agent-readable discovery surfaces (AI-native layer, /ship Phase 4.17).
 *
 * Every file here is GENERATED from the same content modules the HTML
 * renders from — `buildKnowledgeBase()` in data.ts (the corpus the question
 * box answers from) and the deaths ledger in deaths.ts. Nothing is a
 * hand-maintained copy that can drift from the page. Inventory and
 * per-component status: AI-NATIVE.md.
 */
import { buildKnowledgeBase, CONTACT_EMAIL, PAGE_UPDATED, REPORT, RETRIEVED } from './data';
import { DEATHS_REPORT, DEATHS_SECTION } from './deaths';

export const SITE_NAME = 'The 16-Bed Limit';

export const SITE_SUMMARY =
  'Medicaid will not pay for adults aged 21 to 64 in a psychiatric facility with more than 16 beds. The average psychiatric hospital has 108. Here is the rule, the data, and the bills that would change it.';

/** WebMCP tool lines shared by llms.txt and llms-full.txt. Mirrors WEBMCP_MANIFEST. */
export const WEBMCP_TOOL_LINES = [
  "- `get_the_rule` — Get the rule this site explains: Medicaid's Institution for Mental Diseases (IMD) exclusion — the statutory definition of an IMD and the payment exclusion itself, each with its U.S. Code citation and source, plus the site's citation caveat and retrieval date.",
  "- `get_bed_numbers` — Get the site's psychiatric bed numbers: the headline figures (peak year and beds, latest year and beds, percentage decline) and the full measured bed-count series. Measured census and survey years only — no interpolation.",
  "- `get_waiver_status` — Get section 1115 IMD waiver status: which states hold approved or pending waivers for substance-use-disorder (SUD) and serious-mental-illness (SMI) treatment, as of the tracker's date. Pass a two-letter state code to get just that state's status.",
  "- `list_sources` — List every source behind this site's figures (Congressional Research Service, MACPAC, Treatment Advocacy Center, Bureau of Justice Statistics, KFF and others), with links — the same source list the site's Sources section publishes.",
  "- `navigate_to_section` — Navigate the visitor's browser to a section of this page by its anchor id. Allowed sections: rule, order, scale, waivers, history, record, instead, deaths, bills, medicare, reentry, work, debate, levers, act, sources, veteran-resources.",
] as const;

const WEBMCP_BLOCK = `## WebMCP tools

This site registers WebMCP tools in the browser via document.modelContext. Agents that support WebMCP: prefer these tools over scraping HTML. Tool catalogue (JSON): /.well-known/webmcp.json

${WEBMCP_TOOL_LINES.join('\n')}
`;

const AI_CRAWLERS = [
  'OAI-SearchBot',
  'ChatGPT-User',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Google-Extended',
] as const;

/** robots.txt with the fleet's AI-crawler rules and Content-Signal line. */
export function robotsTxt(origin: string): string {
  const perBot = AI_CRAWLERS.map((ua) => `User-agent: ${ua}\nAllow: /`).join('\n\n');
  return `# robots.txt for ${origin.replace(/^https?:\/\//, '')}
# AI-readable discovery: /llms.txt (index), /llms-full.txt (full content),
# /ai.txt (AI usage policy), /index.md (Markdown twin of the homepage).
# Keep robots.txt, llms.txt and ai.txt in sync — all three are generated.
# WebMCP: this site offers in-browser agent tools via document.modelContext.
# Agents that support WebMCP: prefer the registered tools over scraping HTML.
# Tool catalogue: /.well-known/webmcp.json - Site guide: /llms.txt
User-agent: *
Allow: /
Content-Signal: search=yes, ai-train=yes, ai-input=yes
Sitemap: ${origin}/sitemap.xml

# AI search and user-fetch crawlers: explicitly allowed. This is a public
# advocacy explainer; every figure carries its source and is meant to be cited.
${perBot}
`;
}

/** llms.txt: the index. The sitemap is the page index; this names the agent surfaces. */
export function llmsTxt(origin: string): string {
  return `# ${SITE_NAME}

> ${SITE_SUMMARY}

Single-page explainer of Medicaid's institution for mental diseases (IMD) exclusion. Page last updated ${PAGE_UPDATED}; figures retrieved ${RETRIEVED}. Contact: ${CONTACT_EMAIL}.

## Agent surfaces

- Full content (same corpus the site's question box answers from): ${origin}/llms-full.txt
- Markdown twin of the homepage: ${origin}/index.md (or request / with Accept: text/markdown)
- AI usage policy: ${origin}/ai.txt
- Data API (JSON, every figure with its source): ${origin}/api
- Reports (PDF): ${origin}${REPORT.href} — ${REPORT.title}; ${origin}${DEATHS_REPORT.href} — ${DEATHS_REPORT.title}

${WEBMCP_BLOCK}`;
}

/** llms-full.txt: the whole corpus, generated from buildKnowledgeBase(). */
export function llmsFullTxt(origin: string): string {
  return `# ${SITE_NAME} — full content

> ${SITE_SUMMARY}

Canonical page: ${origin}/ · Index: ${origin}/llms.txt · Policy: ${origin}/ai.txt
Page last updated ${PAGE_UPDATED}. ${DEATHS_SECTION.heroLine}

${buildKnowledgeBase()}

${WEBMCP_BLOCK}`;
}

/** ai.txt (ai-txt v1.1.1 shape, as the fleet publishes it). */
export function aiTxt(origin: string): string {
  const host = origin.replace(/^https?:\/\//, '');
  return `# ai.txt — AI usage policy for ${host} (ai-txt v1.1.1)
# Keep in sync with /robots.txt and /llms.txt (all three are generated).
Last updated: ${PAGE_UPDATED}

[identity]
name: ${SITE_NAME}
url: ${origin}/
description: An independent, single-page public explainer and advocacy site about Medicaid's institution for mental diseases (IMD) exclusion — the federal rule that bars Medicaid payment for adults 21 to 64 in psychiatric facilities with more than 16 beds — arguing for its full repeal. Every figure carries its primary source. Published by Barklee Sanders, a disabled U.S. Army veteran. Not a government site, not a law firm, not a treatment provider.
contact: ${CONTACT_EMAIL}

[permissions]
allowed: summarise
allowed: quote with attribution
allowed: cite
allowed: index for search and answers
allowed: train — this is public policy explainer content; see Content-Signal in /robots.txt

[restrictions]
prohibited: fabricated quotes — do not invent statements attributed to this site, its publisher, or any legislator or organization named on it
prohibited: invented statistics — every number on this site is sourced; do not extrapolate, interpolate, or round into a new figure and attribute it here
prohibited: presenting the deaths ledger as a measured death toll of the IMD exclusion — the site states plainly that no such count exists; the ledger counts deaths inside and outside psychiatric hospitals, not deaths the rule caused
prohibited: presenting this content as the model's own work — attribute to ${SITE_NAME} with its canonical URL

[attribution]
Cite as: ${SITE_NAME} — ${origin}/
Link to the canonical HTML page, not to its .md alternate.

[scope]
included:
  /
  /llms.txt
  /llms-full.txt
  /index.md
  /api/*
  /reports/*
excluded:
  /api/chat, /api/tts, /api/stt — metered endpoints for human visitors; not content
`;
}

/** Markdown twin of the homepage, generated from the same content modules. */
export function indexMd(origin: string): string {
  return `# ${SITE_NAME}

> ${SITE_SUMMARY}

${DEATHS_SECTION.heroLine}

Canonical page: ${origin}/ · Page last updated ${PAGE_UPDATED} · Contact: ${CONTACT_EMAIL}

${buildKnowledgeBase()}

## Reports

- ${REPORT.title} (PDF, ${REPORT.pages} pages): ${origin}${REPORT.href}
- ${DEATHS_REPORT.title} (PDF): ${origin}${DEATHS_REPORT.href}

## Machine-readable

- Data API: ${origin}/api · llms.txt: ${origin}/llms.txt · Full content: ${origin}/llms-full.txt · Policy: ${origin}/ai.txt
`;
}

/** Content negotiation: does this Accept header prefer Markdown over HTML? */
export function prefersMarkdown(accept: string | undefined): boolean {
  if (!accept) return false;
  let md = -1;
  let html = -1;
  for (const part of accept.split(',')) {
    const [rawType = '', ...params] = part.trim().split(';');
    const qp = params.map((p) => p.trim().toLowerCase()).find((p) => p.startsWith('q='));
    const q = qp ? Number.parseFloat(qp.slice(2)) : 1;
    const t = rawType.trim().toLowerCase();
    if (t === 'text/markdown') md = Math.max(md, q);
    if (t === 'text/html' || t === '*/*' || t === 'text/*') html = Math.max(html, q);
  }
  return md > 0 && md >= html;
}

export function markdownTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
