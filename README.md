# discord-translate-bot

Discord bot that watches messages in your server and **automatically replies with a Russian translation** whenever someone writes in English or Spanish. Powered by [DeepL](https://www.deepl.com/pro-api) for translation quality and by [`franc`](https://github.com/wooorm/franc) for client-side language detection (no extra API quota burned on Russian messages).

## How it works

1. Bot receives every `MESSAGE_CREATE` event.
2. Cheap filters first: ignore other bots, channels not in the allow-list, and messages too short to be reliably detected.
3. Discord-specific tokens (custom emoji, mentions, code blocks, URLs) are stripped before language detection.
4. `franc` detects the dominant language; only **English** and **Spanish** (configurable) trigger translation.
5. The original (untouched) message text is sent to DeepL → Russian.
6. The translation is posted as a reply to the original message, prefixed with a flag indicator (e.g. `🇬🇧 → 🇷🇺`).

The bot **never edits** user messages and **never pings** the original author (`allowedMentions.repliedUser = false`).

## Quick start (local)

Prerequisites: Node.js 22+, a DeepL API key, a Discord application with a bot user.

```bash
git clone https://github.com/RoyXI/discord-translate-bot.git
cd discord-translate-bot
npm install
cp .env.example .env
# fill in DISCORD_TOKEN and DEEPL_API_KEY
npm run dev
```

## Discord setup

1. Go to <https://discord.com/developers/applications> → **New Application** → give it a name.
2. **Bot** tab → **Reset Token** → copy the token into `DISCORD_TOKEN`.
3. Under **Privileged Gateway Intents**, enable **MESSAGE CONTENT INTENT** (required to read message text).
4. **OAuth2 → URL Generator**:
   - Scopes: `bot`
   - Bot Permissions: `View Channels`, `Send Messages`, `Read Message History`, `Embed Links`
5. Open the generated URL in your browser and invite the bot to your server.

## DeepL setup

1. Sign up at <https://www.deepl.com/pro-api> (the free tier covers 500 000 characters/month).
2. Copy your authentication key into `DEEPL_API_KEY`. Free-tier keys end with `:fx` and the SDK detects this automatically.

## Configuration

All configuration is via environment variables (see `.env.example`):

| Variable | Default | Description |
|----------|---------|-------------|
| `DISCORD_TOKEN` | — | **Required.** Discord bot token. |
| `DEEPL_API_KEY` | — | **Required.** DeepL Authentication Key. |
| `SOURCE_LANGS` | `en,es` | Comma-separated ISO 639-1 codes that trigger translation. |
| `TARGET_LANG` | `ru` | ISO 639-1 target language. |
| `ALLOWED_CHANNEL_IDS` | _(empty = all)_ | Restrict the bot to specific channel IDs. |
| `MIN_MESSAGE_LENGTH` | `4` | Skip messages shorter than this after sanitization. |
| `LOG_LEVEL` | `info` | `trace`, `debug`, `info`, `warn`, `error`, `fatal`. |

## Development

```bash
npm run dev          # tsx watch mode
npm run typecheck    # tsc --noEmit
npm run lint         # eslint
npm test             # vitest run
npm run build        # tsc -> dist/
npm start            # node dist/index.js
```

## Docker

```bash
docker build -t discord-translate-bot .
docker run --rm --env-file .env discord-translate-bot
```

## Project layout

```
src/
  index.ts              entry point, wires Discord client and dispatches messages
  config.ts             env loading and validation
  logger.ts             pino logger factory
  languageDetector.ts   franc wrapper, ISO 639-3 → 639-1 mapping
  messageFilter.ts      cheap pre-checks + Discord token sanitization
  messageHandler.ts     glue: filter → detect → translate → reply
  translator.ts         DeepL SDK adapter
tests/                  vitest unit tests
```

## License

MIT
