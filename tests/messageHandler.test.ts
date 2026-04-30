import { describe, it, expect, vi, beforeEach } from 'vitest';
import { handleMessage } from '../src/messageHandler.js';
import type { BotConfig } from '../src/config.js';
import type { Translator } from '../src/translator.js';

interface FakeMessage {
  id: string;
  content: string;
  channelId: string;
  author: { bot: boolean };
  reply: ReturnType<typeof vi.fn>;
}

function makeMessage(overrides: Partial<FakeMessage> = {}): FakeMessage {
  return {
    id: 'M1',
    content: 'Hello, how are you doing today my friend?',
    channelId: 'C1',
    author: { bot: false },
    reply: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  };
}

const baseConfig: BotConfig = {
  discordToken: 'x',
  deeplApiKey: 'x',
  sourceLangs: ['en', 'es'],
  targetLang: 'ru',
  allowedChannelIds: new Set(),
  minMessageLength: 4,
  logLevel: 'silent',
};

const silentLogger = {
  trace: () => {},
  debug: () => {},
  info: () => {},
  warn: () => {},
  error: () => {},
  fatal: () => {},
} as unknown as Parameters<typeof handleMessage>[1]['logger'];

describe('handleMessage', () => {
  let translator: Translator & { translate: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    translator = { translate: vi.fn().mockResolvedValue('Привет, как у тебя дела сегодня, друг?') };
  });

  it('translates English messages and replies', async () => {
    const msg = makeMessage();
    await handleMessage(msg as never, { translator, config: baseConfig, logger: silentLogger });
    expect(translator.translate).toHaveBeenCalledWith(msg.content, 'en', 'ru');
    expect(msg.reply).toHaveBeenCalledOnce();
    const arg = msg.reply.mock.calls[0]![0] as { content: string };
    expect(arg.content).toContain('Привет');
  });

  it('skips bot messages', async () => {
    const msg = makeMessage({ author: { bot: true } });
    await handleMessage(msg as never, { translator, config: baseConfig, logger: silentLogger });
    expect(translator.translate).not.toHaveBeenCalled();
    expect(msg.reply).not.toHaveBeenCalled();
  });

  it('skips Russian messages (target language)', async () => {
    const msg = makeMessage({ content: 'Привет, как у тебя дела сегодня, друг?' });
    await handleMessage(msg as never, { translator, config: baseConfig, logger: silentLogger });
    expect(translator.translate).not.toHaveBeenCalled();
    expect(msg.reply).not.toHaveBeenCalled();
  });

  it('skips messages outside the allow-list', async () => {
    const msg = makeMessage({ channelId: 'C2' });
    const config = { ...baseConfig, allowedChannelIds: new Set(['C1']) };
    await handleMessage(msg as never, { translator, config, logger: silentLogger });
    expect(translator.translate).not.toHaveBeenCalled();
  });

  it('translates Spanish messages', async () => {
    translator.translate.mockResolvedValue('Привет, как у тебя дела сегодня, мой друг?');
    const msg = makeMessage({ content: 'Hola, ¿cómo estás hoy mi querido amigo?' });
    await handleMessage(msg as never, { translator, config: baseConfig, logger: silentLogger });
    expect(translator.translate).toHaveBeenCalledWith(msg.content, 'es', 'ru');
    expect(msg.reply).toHaveBeenCalledOnce();
  });

  it('does not reply when translation equals original', async () => {
    translator.translate.mockResolvedValue('Hello, how are you doing today my friend?');
    const msg = makeMessage();
    await handleMessage(msg as never, { translator, config: baseConfig, logger: silentLogger });
    expect(msg.reply).not.toHaveBeenCalled();
  });

  it('uses the configured target language flag in the reply prefix', async () => {
    translator.translate.mockResolvedValue('Hallo, wie geht es dir heute, mein Freund?');
    const msg = makeMessage();
    const config = { ...baseConfig, sourceLangs: ['en'], targetLang: 'de' };
    await handleMessage(msg as never, { translator, config, logger: silentLogger });
    expect(translator.translate).toHaveBeenCalledWith(msg.content, 'en', 'de');
    const arg = msg.reply.mock.calls[0]![0] as { content: string };
    expect(arg.content).toContain('🇬🇧 → 🇩🇪');
    expect(arg.content).not.toContain('🇷🇺');
  });

  it('falls back to uppercase ISO code when no flag is mapped', async () => {
    translator.translate.mockResolvedValue('Translated body');
    const msg = makeMessage();
    const config = { ...baseConfig, sourceLangs: ['en'], targetLang: 'xx' };
    await handleMessage(msg as never, { translator, config, logger: silentLogger });
    const arg = msg.reply.mock.calls[0]![0] as { content: string };
    expect(arg.content).toContain('🇬🇧 → XX');
  });

  it('logs and swallows translator errors without throwing', async () => {
    translator.translate.mockRejectedValue(new Error('boom'));
    const msg = makeMessage();
    await expect(
      handleMessage(msg as never, { translator, config: baseConfig, logger: silentLogger }),
    ).resolves.toBeUndefined();
    expect(msg.reply).not.toHaveBeenCalled();
  });
});
