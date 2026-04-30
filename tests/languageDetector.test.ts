import { describe, it, expect } from 'vitest';
import { detectLanguage } from '../src/languageDetector.js';

describe('detectLanguage', () => {
  const whitelist = ['en', 'es', 'ru'];

  it('detects English text', () => {
    const result = detectLanguage(
      'The quick brown fox jumps over the lazy dog every single morning',
      { whitelistIso1: whitelist },
    );
    expect(result).toBe('en');
  });

  it('detects Spanish text', () => {
    const result = detectLanguage(
      'El rápido zorro marrón salta sobre el perro perezoso todas las mañanas',
      { whitelistIso1: whitelist },
    );
    expect(result).toBe('es');
  });

  it('detects Russian text', () => {
    const result = detectLanguage(
      'Быстрая коричневая лиса прыгает через ленивую собаку каждое утро',
      { whitelistIso1: whitelist },
    );
    expect(result).toBe('ru');
  });

  it('returns null for text shorter than minLength', () => {
    expect(detectLanguage('hi', { whitelistIso1: whitelist, minLength: 4 })).toBeNull();
  });

  it('returns null for empty input', () => {
    expect(detectLanguage('', { whitelistIso1: whitelist })).toBeNull();
  });
});
