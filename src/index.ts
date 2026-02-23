import { loadConfig } from "./config.js";
import { createDiscordClient } from "./clients/discord.js";
import { createTwitterClient } from "./clients/twitter.js";
import { createLLMProvider } from "./ai/provider.js";
import { createMessageHandler } from "./handlers/message-create.js";
import { createInteractionHandler } from "./handlers/interaction-create.js";
import { logger } from "./utils/logger.js";

const config = loadConfig();

const discord = createDiscordClient(config.discord.token);
const llm = createLLMProvider(config);

const hasTwitter = config.twitter.appKey && config.twitter.appSecret && config.twitter.accessToken && config.twitter.accessSecret;
const twitter = hasTwitter ? createTwitterClient(config.twitter) : null;
if (!hasTwitter) logger.warn("Twitter credentials missing — preview flow will work but posting is disabled");

discord.once("ready", (client) => {
  logger.info(`Logged in as ${client.user.tag}`);
});

discord.on("messageCreate", createMessageHandler(config, llm));
discord.on("interactionCreate", createInteractionHandler(twitter));

// Graceful shutdown
function shutdown() {
  logger.info("Shutting down...");
  discord.destroy();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
