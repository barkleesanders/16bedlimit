import { describe, expect, it } from 'vitest';
import { CSS } from './styles';

// Regression guards for the 2026-12-16 responsive audit. Each of these broke the
// layout at real viewports (375 / 768 / 1280) without failing any other gate.
describe('responsive CSS', () => {
  it('keeps the .wrap side gutter on the hero (no padding shorthand on .hero)', () => {
    // .hero shares an element with .wrap; a `padding:` shorthand zeroes the gutter.
    expect(CSS).not.toMatch(/\.hero\s*\{[^}]*\bpadding\s*:/);
    expect(CSS).toMatch(/\.hero\s*\{[^}]*padding-top\s*:/);
  });

  it('lets source-link runs wrap so they cannot widen the page', () => {
    expect(CSS).toMatch(/\.caveat \.why__src,\s*span\.why__src\s*\{\s*white-space:\s*normal;/);
    expect(CSS).toMatch(
      /@media \(max-width: 620px\) \{ \.why__src \{ white-space: normal; overflow-wrap: anywhere; \} \}/,
    );
  });

  it('has a well-formed phone max-height rule for draft bodies', () => {
    expect(CSS).toContain('@media (max-width:640px){.draft__body{max-height:11rem}}');
    expect(CSS).not.toContain('.draft__bodymax-height');
  });
});
