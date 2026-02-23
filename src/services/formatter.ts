import type { LLMProvider, FormatResult } from "../ai/provider.js";

export async function formatForTwitter(
  provider: LLMProvider,
  discordContent: string,
): Promise<FormatResult> {
  return provider.formatForTwitter(discordContent);
}
