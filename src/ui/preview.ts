import {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  type MessageCreateOptions,
} from "discord.js";

/** In-memory store: source message ID → tweets to post */
export const pendingTweets = new Map<string, string[]>();

export function buildPreview(
  sourceMessageId: string,
  tweets: string[],
  authorName: string,
): MessageCreateOptions {
  pendingTweets.set(sourceMessageId, tweets);

  const isThread = tweets.length > 1;
  const title = isThread
    ? `Thread Preview (${tweets.length} tweets)`
    : "Tweet Preview";

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setColor(0x1da1f2)
    .setFooter({ text: `Source: ${authorName} | ID: ${sourceMessageId}` })
    .setTimestamp();

  for (let i = 0; i < tweets.length; i++) {
    const tweet = tweets[i];
    const label = isThread ? `Tweet ${i + 1}` : "Tweet";
    embed.addFields({
      name: `${label} (${tweet.length}/280)`,
      value: tweet,
    });
  }

  const row = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`approve_${sourceMessageId}`)
      .setLabel("Approve")
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`reject_${sourceMessageId}`)
      .setLabel("Reject")
      .setStyle(ButtonStyle.Danger),
  );

  return { embeds: [embed], components: [row] };
}
