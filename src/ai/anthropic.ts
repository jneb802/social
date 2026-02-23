import Anthropic from "@anthropic-ai/sdk";
import type { Config } from "../config.js";
import type { LLMProvider, FormatResult } from "./provider.js";

const SYSTEM_PROMPT = `You are a social media formatter. Your job is to take Discord dev-blog posts and reformat them as tweets for Twitter/X.

Rules:
- Each tweet must be at most 280 characters
- Strip Discord-specific markdown (custom emoji codes, channel mentions, role mentions)
- Keep the message's meaning and tone intact
- If the content fits in one tweet, return one tweet
- If the content is too long, split it into a thread — each tweet should be self-contained enough to read alone but flow as a thread
- Do NOT add hashtags unless they were in the original
- Do NOT add emoji unless they were in the original
- Write in a natural, conversational tone

Respond with ONLY a JSON object in this exact format, no other text:
{"tweets": ["tweet text here"]}

For threads:
{"tweets": ["first tweet", "second tweet", "third tweet"]}`;

export function createAnthropicProvider(config: Config): LLMProvider {
  const client = new Anthropic({ apiKey: config.ai.anthropicApiKey });
  const model = config.ai.model || "claude-sonnet-4-20250514";

  return {
    name: "anthropic",
    async formatForTwitter(discordContent: string): Promise<FormatResult> {
      const response = await client.messages.create({
        model,
        max_tokens: 1024,
        system: SYSTEM_PROMPT,
        messages: [
          {
            role: "user",
            content: `Reformat this Discord dev-blog post for Twitter:\n\n${discordContent}`,
          },
        ],
      });

      const text =
        response.content[0].type === "text" ? response.content[0].text : "";
      const parsed = JSON.parse(text) as FormatResult;

      if (!Array.isArray(parsed.tweets) || parsed.tweets.length === 0) {
        throw new Error("LLM returned invalid format — expected {tweets: string[]}");
      }

      return parsed;
    },
  };
}
