/**
 * Strip Discord-specific tokens that confuse language detection and waste DeepL quota:
 * custom emoji `<:name:id>`, mentions `<@id>` / `<#id>` / `<@&id>`, URLs, and standalone code blocks.
 * Returns an empty string if nothing meaningful remains.
 */
export function sanitizeForDetection(content: string): string {
  return content
    .replace(/<a?:[\w~]+:\d+>/g, ' ') // custom emoji
    .replace(/<@!?\d+>/g, ' ') // user mention
    .replace(/<@&\d+>/g, ' ') // role mention
    .replace(/<#\d+>/g, ' ') // channel mention
    .replace(/```[\s\S]*?```/g, ' ') // fenced code block
    .replace(/`[^`]*`/g, ' ') // inline code
    .replace(/https?:\/\/\S+/g, ' ') // URLs
    .replace(/\s+/g, ' ')
    .trim();
}

export interface ShouldTranslateInput {
  content: string;
  authorIsBot: boolean;
  channelId: string;
  allowedChannelIds: Set<string>;
  minLength: number;
}

export interface ShouldTranslateResult {
  ok: boolean;
  reason?: string;
  sanitized?: string;
}

/**
 * Apply cheap filters before invoking the language detector / DeepL.
 */
export function shouldConsider(input: ShouldTranslateInput): ShouldTranslateResult {
  if (input.authorIsBot) return { ok: false, reason: 'author-is-bot' };
  if (input.allowedChannelIds.size > 0 && !input.allowedChannelIds.has(input.channelId)) {
    return { ok: false, reason: 'channel-not-allowed' };
  }
  const sanitized = sanitizeForDetection(input.content);
  if (sanitized.length < input.minLength) {
    return { ok: false, reason: 'too-short' };
  }
  return { ok: true, sanitized };
}
