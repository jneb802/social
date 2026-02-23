import type { TwitterApi } from "twitter-api-v2";
import { logger } from "../utils/logger.js";

export interface PostResult {
  tweetIds: string[];
  url: string;
}

export async function postToTwitter(
  client: TwitterApi,
  tweets: string[],
): Promise<PostResult> {
  if (tweets.length === 1) {
    const result = await client.v2.tweet(tweets[0]);
    const id = result.data.id;
    logger.info(`Posted tweet ${id}`);
    return { tweetIds: [id], url: `https://x.com/i/status/${id}` };
  }

  // Post as thread
  const tweetIds: string[] = [];
  let lastId: string | undefined;

  for (const text of tweets) {
    const payload: { text: string; reply?: { in_reply_to_tweet_id: string } } = { text };
    if (lastId) {
      payload.reply = { in_reply_to_tweet_id: lastId };
    }
    const result = await client.v2.tweet(payload);
    lastId = result.data.id;
    tweetIds.push(lastId);
    logger.info(`Posted thread tweet ${lastId}`);
  }

  return {
    tweetIds,
    url: `https://x.com/i/status/${tweetIds[0]}`,
  };
}
