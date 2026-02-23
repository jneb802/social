import {
  type Interaction,
  type ButtonInteraction,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} from "discord.js";
import type { TwitterApi } from "twitter-api-v2";
import { pendingTweets } from "../ui/preview.js";
import { postToTwitter } from "../services/poster.js";
import { logger } from "../utils/logger.js";

export function createInteractionHandler(twitter: TwitterApi | null) {
  return async (interaction: Interaction) => {
    if (!interaction.isButton()) return;
    const button = interaction as ButtonInteraction;

    const [action, sourceMessageId] = button.customId.split("_", 2);
    if (!sourceMessageId || (action !== "approve" && action !== "reject")) return;

    const tweets = pendingTweets.get(sourceMessageId);
    if (!tweets) {
      await button.reply({ content: "This preview has expired (bot may have restarted).", ephemeral: true });
      return;
    }

    if (action === "reject") {
      pendingTweets.delete(sourceMessageId);
      await disableButtons(button);
      await button.reply({ content: "Tweet discarded.", ephemeral: true });
      logger.info(`Rejected tweet for message ${sourceMessageId}`);
      return;
    }

    // Approve
    if (!twitter) {
      await button.reply({ content: "Twitter is not configured — set TWITTER_* env vars and restart.", ephemeral: true });
      return;
    }

    await button.deferReply({ ephemeral: true });

    try {
      const result = await postToTwitter(twitter, tweets);
      pendingTweets.delete(sourceMessageId);
      await disableButtons(button);
      await button.editReply({ content: `Posted! ${result.url}` });
      logger.info(`Approved and posted tweet for message ${sourceMessageId}: ${result.url}`);
    } catch (err) {
      logger.error("Failed to post tweet", err);
      await button.editReply({
        content: `Failed to post tweet: ${err instanceof Error ? err.message : "unknown error"}. Preview kept for retry.`,
      });
    }
  };
}

async function disableButtons(button: ButtonInteraction) {
  try {
    const disabledRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder()
        .setCustomId("approve_done")
        .setLabel("Approve")
        .setStyle(ButtonStyle.Success)
        .setDisabled(true),
      new ButtonBuilder()
        .setCustomId("reject_done")
        .setLabel("Reject")
        .setStyle(ButtonStyle.Danger)
        .setDisabled(true),
    );
    await button.message.edit({ components: [disabledRow] });
  } catch {
    // best-effort
  }
}
