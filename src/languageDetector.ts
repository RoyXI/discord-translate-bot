import { franc } from 'franc';

// Map ISO 639-3 codes returned by `franc` to the ISO 639-1 codes we use everywhere else.
const ISO3_TO_ISO1: Record<string, string> = {
  eng: 'en',
  spa: 'es',
  rus: 'ru',
  ukr: 'uk',
  por: 'pt',
  fra: 'fr',
  deu: 'de',
  ita: 'it',
  pol: 'pl',
  jpn: 'ja',
  kor: 'ko',
  zho: 'zh',
  cmn: 'zh',
  ara: 'ar',
  tur: 'tr',
  nld: 'nl',
};

export interface DetectionOptions {
  /** Restrict franc's candidate set to these ISO 639-1 codes plus the target language. */
  whitelistIso1?: string[];
  /** Minimum text length to attempt detection; shorter inputs return null. */
  minLength?: number;
}

/**
 * Detect the dominant language of `text` and return an ISO 639-1 code, or null if undetermined.
 * Whitelisting candidate languages drastically improves accuracy on short Discord messages.
 */
export function detectLanguage(text: string, options: DetectionOptions = {}): string | null {
  const minLength = options.minLength ?? 4;
  const cleaned = text.trim();
  if (cleaned.length < minLength) return null;

  const whitelistIso3 = options.whitelistIso1
    ? Object.entries(ISO3_TO_ISO1)
        .filter(([, iso1]) => options.whitelistIso1!.includes(iso1))
        .map(([iso3]) => iso3)
    : undefined;

  const code = franc(cleaned, {
    minLength,
    only: whitelistIso3,
  });

  if (code === 'und') return null;
  return ISO3_TO_ISO1[code] ?? null;
}
