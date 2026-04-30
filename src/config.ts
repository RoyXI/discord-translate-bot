import 'dotenv/config';

export interface BotConfig {
  discordToken: string;
  deeplApiKey: string;
  sourceLangs: string[];
  targetLang: string;
  allowedChannelIds: Set<string>;
  minMessageLength: number;
  logLevel: string;
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value || value.trim() === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value.trim();
}

function parseList(value: string | undefined, fallback: string[]): string[] {
  if (!value) return fallback;
  return value
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s.length > 0);
}

function parseSet(value: string | undefined): Set<string> {
  if (!value) return new Set();
  return new Set(
    value
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0),
  );
}

export function loadConfig(): BotConfig {
  const minLenRaw = process.env.MIN_MESSAGE_LENGTH;
  const minLen = minLenRaw ? Number.parseInt(minLenRaw, 10) : 4;
  if (Number.isNaN(minLen) || minLen < 1) {
    throw new Error(`Invalid MIN_MESSAGE_LENGTH: ${minLenRaw}`);
  }

  return {
    discordToken: requireEnv('DISCORD_TOKEN'),
    deeplApiKey: requireEnv('DEEPL_API_KEY'),
    sourceLangs: parseList(process.env.SOURCE_LANGS, ['en', 'es']),
    targetLang: (process.env.TARGET_LANG ?? 'ru').trim().toLowerCase(),
    allowedChannelIds: parseSet(process.env.ALLOWED_CHANNEL_IDS),
    minMessageLength: minLen,
    logLevel: (process.env.LOG_LEVEL ?? 'info').trim().toLowerCase(),
  };
}
