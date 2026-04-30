import { describe, it, expect } from 'vitest';
import { sanitizeForDetection, shouldConsider } from '../src/messageFilter.js';

describe('sanitizeForDetection', () => {
  it('strips custom emoji', () => {
    expect(sanitizeForDetection('hello <:wave:123456789> friend')).toBe('hello friend');
  });

  it('strips animated custom emoji', () => {
    expect(sanitizeForDetection('test <a:dance:42> message')).toBe('test message');
  });

  it('strips user, role and channel mentions', () => {
    expect(sanitizeForDetection('hi <@123> see <#456> and <@&789>')).toBe('hi see and');
  });

  it('strips fenced and inline code blocks', () => {
    expect(sanitizeForDetection('look at ```const x = 1;``` and `y` ok')).toBe('look at and ok');
  });

  it('strips URLs', () => {
    expect(sanitizeForDetection('see https://example.com/page?x=1 for info')).toBe('see for info');
  });

  it('collapses whitespace and trims', () => {
    expect(sanitizeForDetection('  hello   world  ')).toBe('hello world');
  });
});

describe('shouldConsider', () => {
  const base = {
    content: 'hello there friend',
    authorIsBot: false,
    channelId: 'C1',
    allowedChannelIds: new Set<string>(),
    minLength: 4,
  };

  it('rejects bot authors', () => {
    expect(shouldConsider({ ...base, authorIsBot: true }).ok).toBe(false);
  });

  it('rejects channels not in allow-list when allow-list is non-empty', () => {
    const result = shouldConsider({ ...base, allowedChannelIds: new Set(['C2']) });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('channel-not-allowed');
  });

  it('accepts any channel when allow-list is empty', () => {
    expect(shouldConsider(base).ok).toBe(true);
  });

  it('rejects messages shorter than minLength after sanitization', () => {
    const result = shouldConsider({ ...base, content: 'hi <@1>', minLength: 5 });
    expect(result.ok).toBe(false);
    expect(result.reason).toBe('too-short');
  });

  it('returns sanitized text on success', () => {
    const result = shouldConsider({ ...base, content: 'hello <@1> friend' });
    expect(result.ok).toBe(true);
    expect(result.sanitized).toBe('hello friend');
  });
});
