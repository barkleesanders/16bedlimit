# AI-Native Layer — The 16-Bed Limit

Tier: **2** (public content site; see `WEBMCP.md`). Standard: the ship skill's
`shared/ai-native.md`, verified against on 2026-12-18. Every discovery file below is
GENERATED at request time in `src/agent-surfaces.ts` from the same content modules
the HTML renders from (`buildKnowledgeBase()` in `src/data.ts`, the deaths ledger in
`src/deaths.ts`); none is a hand-maintained copy. Tests: `src/agent-surfaces.test.ts`.

| Component | Status | Where / how |
|---|---|---|
| robots.txt AI-crawler rules + Content-Signal | live | `GET /robots.txt` — `Content-Signal: search=yes, ai-train=yes, ai-input=yes`; explicit `Allow: /` for OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot, Google-Extended; WebMCP comment block |
| Generated `/sitemap.xml` | live | `src/index.tsx` builds it from `PAGE_UPDATED` + `REPORT` (homepage + the record PDF) |
| `/llms.txt` + `/llms-full.txt` | live | `llmsTxt()` indexes every agent surface + the 5 WebMCP tools; `llmsFullTxt()` = the whole `buildKnowledgeBase()` corpus (the question box's own grounding), `text/markdown`, `x-markdown-tokens` |
| `/ai.txt` | live | `aiTxt()` — real identity (independent advocacy site, Barklee Sanders, not a government/legal/treatment site), permissions, the deaths-ledger misuse restriction, attribution, scope |
| Markdown twins | live | `GET /index.md` and `Accept: text/markdown` on `/` (q-aware, `Vary: Accept`); generated from the knowledge base; `/nope.md`, `/admin.md` → 404. Single-page site, so one twin. HTML head carries `<link rel="alternate" type="text/markdown">` + `<link rel="describedby" href="/llms.txt">` |
| JSON-LD + meta summary | live | `@graph` in the served head (`src/index.tsx`), plain `description` meta |
| WebMCP | live | 4 Answer + 1 Action tools, `/.well-known/webmcp.json`, beacon `POST /api/webmcp-beacon`, origin-trial meta, `<link rel="webmcp">` — see `WEBMCP.md` |
| MCP server | NOT-APPLICABLE | The site exposes its content as a public JSON data API (`/api/*`, every figure with its source) and WebMCP tools; it has no queryable service beyond that, and the question box is a metered Workers AI call deliberately kept off the agent surface |
| Site CLI | NOT-APPLICABLE | No operator workflows: the site is a static explainer with no accounts, submissions, or admin |

## Verify (post-deploy, by execution)

```sh
O=https://16bedlimit.com; CB=$(date +%s)
curl -s "$O/robots.txt?cb=$CB" | grep Content-Signal
curl -s "$O/llms-full.txt?cb=$CB" | grep -c "Deaths inside versus outside"
curl -sI -H 'Accept: text/markdown' "$O/?cb=$CB" | grep -iE 'content-type|x-markdown-tokens'
curl -s "$O/ai.txt?cb=$CB" | grep '^name:'
```
