import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { loadConfig } from '../src/config.js';

const SAVED_KEYS = [
  'DISCORD_TOKEN',
  'DEEPL_API_KEY',
  'SOURCE_LANGS',
  'TARGET_LANG',
  'ALLOWED_CHANNEL_IDS',
  'MIN_MESSAGE_LENGTH',
  'LOG_LEVEL',
] as const;

describe('loadConfig', () => {
  let saved: Record<string, string | undefined> = {};

  beforeEach(() => {
    saved = {};
    for (const k of SAVED_KEYS) {
      saved[k] = process.env[k];
      delete process.env[k];
    }
  });

  afterEach(() => {
    for (const k of SAVED_KEYS) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  });

  it('throws when DISCORD_TOKEN is missing', () => {
    process.env.DEEPL_API_KEY = 'k';
    expect(() => loadConfig()).toThrow(/DISCORD_TOKEN/);
  });

  it('throws when DEEPL_API_KEY is missing', () => {
    process.env.DISCORD_TOKEN = 't';
    expect(() => loadConfig()).toThrow(/DEEPL_API_KEY/);
  });

  it('uses sane defaults', () => {
    process.env.DISCORD_TOKEN = 't';
    process.env.DEEPL_API_KEY = 'k';
    const cfg = loadConfig();
    expect(cfg.sourceLangs).toEqual(['en', 'es']);
    expect(cfg.targetLang).toBe('ru');
    expect(cfg.allowedChannelIds.size).toBe(0);
    expect(cfg.minMessageLength).toBe(4);
    expect(cfg.logLevel).toBe('info');
  });

  it('parses overrides', () => {
    process.env.DISCORD_TOKEN = 't';
    process.env.DEEPL_API_KEY = 'k';
    process.env.SOURCE_LANGS = 'EN, fr';
    process.env.TARGET_LANG = 'DE';
    process.env.ALLOWED_CHANNEL_IDS = '111, 222';
    process.env.MIN_MESSAGE_LENGTH = '10';
    process.env.LOG_LEVEL = 'debug';
    const cfg = loadConfig();
    expect(cfg.sourceLangs).toEqual(['en', 'fr']);
    expect(cfg.targetLang).toBe('de');
    expect(cfg.allowedChannelIds).toEqual(new Set(['111', '222']));
    expect(cfg.minMessageLength).toBe(10);
    expect(cfg.logLevel).toBe('debug');
  });

  it('rejects invalid MIN_MESSAGE_LENGTH', () => {
    process.env.DISCORD_TOKEN = 't';
    process.env.DEEPL_API_KEY = 'k';
    process.env.MIN_MESSAGE_LENGTH = 'abc';
    expect(() => loadConfig()).toThrow(/MIN_MESSAGE_LENGTH/);
  });
});
