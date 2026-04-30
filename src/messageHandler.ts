import type { Message } from 'discord.js';
import type { BotConfig } from './config.js';
import { detectLanguage } from './languageDetector.js';
import { shouldConsider } from './messageFilter.js';
import type { Translator } from './translator.js';
import type { Logger } from './logger.js';

const FLAG_BY_LANG: Record<string, string> = {
  en: '🇬🇧',
  es: '🇪🇸',
  fr: '🇫🇷',
  de: '🇩🇪',
  it: '🇮🇹',
  pt: '🇵🇹',
  ru: '🇷🇺',
  uk: '🇺🇦',
  ja: '🇯🇵',
  zh: '🇨🇳',
};

export interface HandlerDeps {
  translator: Translator;
  config: BotConfig;
  logger: Logger;
}

export async function handleMessage(message: Message, deps: HandlerDeps): Promise<void> {
  const { translator, config, logger } = deps;

  const verdict = shouldConsider({
    content: message.content,
    authorIsBot: message.author.bot,
    channelId: message.channelId,
    allowedChannelIds: config.allowedChannelIds,
    minLength: config.minMessageLength,
  });
  if (!verdict.ok) {
    logger.trace({ reason: verdict.reason, msgId: message.id }, 'skipping message');
    return;
  }

  const candidates = [...config.sourceLangs, config.targetLang];
  const detected = detectLanguage(verdict.sanitized!, {
    whitelistIso1: candidates,
    minLength: config.minMessageLength,
  });
  if (!detected) {
    logger.debug({ msgId: message.id }, 'language undetermined');
    return;
  }
  if (!config.sourceLangs.includes(detected)) {
    logger.trace({ msgId: message.id, detected }, 'language not in source list');
    return;
  }

  try {
    const translated = await translator.translate(message.content, detected, config.targetLang);
    if (translated.trim() === message.content.trim()) {
      logger.debug({ msgId: message.id }, 'translation identical, skipping reply');
      return;
    }
    const sourceLabel = FLAG_BY_LANG[detected] ?? detected.toUpperCase();
    const targetLabel = FLAG_BY_LANG[config.targetLang] ?? config.targetLang.toUpperCase();
    const body = `${sourceLabel} → ${targetLabel}\n${translated}`;
    await message.reply({ content: body.slice(0, 2000), allowedMentions: { repliedUser: false } });
    logger.info({ msgId: message.id, detected, length: translated.length }, 'translated');
  } catch (err) {
    logger.error({ err, msgId: message.id }, 'translation failed');
  }
}
