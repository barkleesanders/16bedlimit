import { describe, expect, it } from 'vitest';
import { CLIENT_JS } from './client-script';

/**
 * CRISIS_RE lives inside the String.raw template that is served as /app.js,
 * so these tests rebuild it from the exact text the browser receives rather
 * than from a copy kept here.
 */
function crisisRegex(): RegExp {
  const m = CLIENT_JS.match(/const CRISIS_RE = \/(.+)\/([a-z]*);/);
  if (!m?.[1]) throw new Error('CRISIS_RE not found in CLIENT_JS');
  return new RegExp(m[1], m[2]);
}

describe('CRISIS_RE in the served client script', () => {
  const re = crisisRegex();

  it('is case-insensitive and keeps its word boundaries', () => {
    expect(re.flags).toContain('i');
    expect(re.source.startsWith('\\b(')).toBe(true);
    expect(re.source.endsWith(')\\b')).toBe(true);
  });

  it.each([
    // suicide and its forms (the old "suicid" stem never matched these)
    'I am suicidal',
    'thinking about suicide',
    'Suicide',
    'he talked about suicides in the unit',
    'she was feeling suicidal again',
    // overdose forms
    'overdose',
    'my brother overdosed',
    'he keeps overdosing',
    'two overdoses this year',
    // self-harm forms
    'self-harm',
    'self harm',
    'selfharm',
    'he is self-harming',
    'she self-harmed last night',
    'he self-harms',
    // kill / hurt + reflexive pronoun
    'I want to kill myself',
    'he wants to kill himself',
    'she said she would kill herself',
    'they might kill themselves',
    'they might kill themself',
    'do not kill yourself',
    'he is killing himself slowly',
    'I keep hurting myself',
    'she hurt herself',
    'he hurts himself',
    'they hurt themselves',
    // end + possessive + life
    'I want to end my life',
    'he wants to end his life',
    'she tried to end her life',
    'they talked about ending their life',
    // existing phrases still match
    'I want to die',
    'he wants to die',
    'I wanted to die last night',
    'she keeps wanting to die',
    'I am in crisis right now',
    'this is an emergency',
  ])('matches %j', (text) => {
    expect(re.test(text)).toBe(true);
  });

  it.each([
    'emergent care',
    'an emergent pattern',
    'harmless question about bed limits',
    'self-harmless',
    'How many beds can an IMD have?',
    'the 16 bed limit and Medicaid',
    'a die-hard supporter',
    'overdue report',
    'the killer app for hospitals',
    'lifelong policy',
  ])('does not match %j', (text) => {
    expect(re.test(text)).toBe(false);
  });
});
