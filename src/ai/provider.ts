import type { Config } from "../config.js";
import { createAnthropicProvider } from "./anthropic.js";

export interface FormatResult {
  tweets: string[];
}

export interface LLMProvider {
  name: string;
  formatForTwitter(discordContent: string): Promise<FormatResult>;
}

export function createLLMProvider(config: Config): LLMProvider {
  switch (config.ai.provider) {
    case "anthropic":
      return createAnthropicProvider(config);
    default:
      throw new Error(`Unknown AI provider: ${config.ai.provider}`);
  }
}
