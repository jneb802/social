import type { Message, TextChannel } from "discord.js";
import type { Config } from "../config.js";
import type { LLMProvider } from "../ai/provider.js";
import { formatForTwitter } from "../services/formatter.js";
import { buildPreview } from "../ui/preview.js";
import { logger } from "../utils/logger.js";

export function createMessageHandler(config: Config, llm: LLMProvider) {
  return async (message: Message) => {
    // Guard: correct channel, correct author, not a bot
    if (message.channel.id !== config.discord.sourceChannelId) return;
    if (message.author.id !== config.discord.allowedAuthorId) return;
    if (message.author.bot) return;

    const content = message.content.trim();
    if (!content) return;

    logger.info(`New dev-blog message from ${message.author.tag}: ${content.slice(0, 80)}...`);

    try {
      const result = await formatForTwitter(llm, content);

      const previewChannel = message.client.channels.cache.get(
        config.discord.previewChannelId,
      ) as TextChannel | undefined;

      if (!previewChannel) {
        logger.error("Preview channel not found in cache");
        return;
      }

      const preview = buildPreview(message.id, result.tweets, message.author.tag);
      await previewChannel.send(preview);
      logger.info(`Preview sent for message ${message.id}`);
    } catch (err) {
      logger.error("Failed to format message", err);

      try {
        const previewChannel = message.client.channels.cache.get(
          config.discord.previewChannelId,
        ) as TextChannel | undefined;
        await previewChannel?.send(
          `Failed to format message ${message.id} for Twitter. Please retry.`,
        );
      } catch {
        // best-effort error notification
      }
    }
  };
}
