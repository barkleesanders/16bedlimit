import { describe, expect, it } from 'vitest';
import { aiTxt, indexMd, llmsFullTxt, llmsTxt, prefersMarkdown, robotsTxt } from './agent-surfaces';
import { buildKnowledgeBase } from './data';
import { CSS } from './styles';

const O = 'https://16bedlimit.com';

describe('agent-readable discovery surfaces (AI-native layer)', () => {
  it('robots.txt carries the Content-Signal line, AI-crawler allows, and the sitemap', () => {
    const r = robotsTxt(O);
    expect(r).toContain('Content-Signal: search=yes, ai-train=yes, ai-input=yes');
    expect(r).toContain(`Sitemap: ${O}/sitemap.xml`);
    for (const ua of ['OAI-SearchBot', 'ChatGPT-User', 'Claude-SearchBot', 'PerplexityBot']) {
      expect(r).toContain(`User-agent: ${ua}\nAllow: /`);
    }
    expect(r).toContain('/.well-known/webmcp.json');
    expect(r).not.toMatch(/Disallow: \/\s*$/m);
  });

  it('llms.txt indexes every agent surface and the five WebMCP tools', () => {
    const t = llmsTxt(O);
    for (const path of [
      '/llms-full.txt',
      '/index.md',
      '/ai.txt',
      '/api',
      '/.well-known/webmcp.json',
    ]) {
      expect(t).toContain(path);
    }
    for (const tool of [
      'get_the_rule',
      'get_bed_numbers',
      'get_waiver_status',
      'list_sources',
      'navigate_to_section',
    ]) {
      expect(t).toContain(`\`${tool}\``);
    }
    expect(t).toContain('deaths, bills');
  });

  it('llms-full.txt and index.md are generated from the knowledge base, not a copy', () => {
    const kb = buildKnowledgeBase();
    expect(kb.length).toBeGreaterThan(20_000);
    expect(llmsFullTxt(O)).toContain(kb);
    expect(indexMd(O)).toContain(kb);
    // The 2026-12-18 deaths ledger must be in the corpus every agent reads.
    expect(llmsFullTxt(O)).toContain('Deaths inside versus outside psychiatric hospitals');
    expect(indexMd(O)).toContain('World War I and World War II combined');
  });

  it("ai.txt states this site's real identity and the deaths-ledger restriction", () => {
    const a = aiTxt(O);
    expect(a).toContain('[identity]');
    expect(a).toContain('name: The 16-Bed Limit');
    expect(a).toContain(`url: ${O}/`);
    expect(a).toContain('contact: hello@16bedlimit.com');
    expect(a).toContain('as a measured death toll');
    expect(a).not.toMatch(/AIVA|ESBE|501\(c\)/);
  });

  it('content negotiation prefers markdown only when the client asks for it', () => {
    expect(prefersMarkdown(undefined)).toBe(false);
    expect(prefersMarkdown('text/html,application/xhtml+xml,*/*;q=0.8')).toBe(false);
    expect(prefersMarkdown('text/markdown')).toBe(true);
    expect(prefersMarkdown('text/markdown, text/html;q=0.5')).toBe(true);
    expect(prefersMarkdown('text/html, text/markdown;q=0.5')).toBe(false);
    expect(prefersMarkdown('text/markdown;q=0')).toBe(false);
  });
});

describe('font standard: Allo self-hosted as the primary text face', () => {
  it('declares the Allo @font-face on a same-origin woff2 and uses it for body text', () => {
    expect(CSS).toMatch(
      /@font-face\s*\{[^}]*font-family:\s*"Allo"[^}]*\/fonts\/AlloVariable-latin\.woff2/s,
    );
    expect(CSS).toMatch(/--sans:\s*"Allo"/);
    expect(CSS).not.toContain('IBM Plex');
  });
});
