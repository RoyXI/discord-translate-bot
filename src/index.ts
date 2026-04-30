import { Client, Events, GatewayIntentBits, Partials } from 'discord.js';
import { loadConfig } from './config.js';
import { createLogger } from './logger.js';
import { DeepLTranslator } from './translator.js';
import { handleMessage } from './messageHandler.js';

async function main(): Promise<void> {
  const config = loadConfig();
  const logger = createLogger(config.logLevel);
  const translator = new DeepLTranslator(config.deeplApiKey);

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.DirectMessages,
    ],
    partials: [Partials.Channel, Partials.Message],
  });

  client.once(Events.ClientReady, (c) => {
    logger.info({ user: c.user.tag, guilds: c.guilds.cache.size }, 'discord bot ready');
  });

  client.on(Events.MessageCreate, (message) => {
    void handleMessage(message, { translator, config, logger });
  });

  client.on(Events.Error, (err) => {
    logger.error({ err }, 'discord client error');
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'shutting down');
    await client.destroy();
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  await client.login(config.discordToken);
}

main().catch((err) => {
  console.error('fatal:', err);
  process.exit(1);
});
