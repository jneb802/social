import "dotenv/config";

function required(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function optional(key: string): string {
  return process.env[key] || "";
}

export interface Config {
  discord: {
    token: string;
    sourceChannelId: string;
    previewChannelId: string;
    allowedAuthorId: string;
  };
  twitter: {
    appKey: string;
    appSecret: string;
    accessToken: string;
    accessSecret: string;
  };
  ai: {
    provider: string;
    anthropicApiKey: string;
    model?: string;
  };
}

export function loadConfig(): Config {
  return {
    discord: {
      token: required("DISCORD_BOT_TOKEN"),
      sourceChannelId: required("DISCORD_SOURCE_CHANNEL_ID"),
      previewChannelId: required("DISCORD_PREVIEW_CHANNEL_ID"),
      allowedAuthorId: required("DISCORD_ALLOWED_AUTHOR_ID"),
    },
    twitter: {
      appKey: optional("TWITTER_APP_KEY"),
      appSecret: optional("TWITTER_APP_SECRET"),
      accessToken: optional("TWITTER_ACCESS_TOKEN"),
      accessSecret: optional("TWITTER_ACCESS_SECRET"),
    },
    ai: {
      provider: process.env.AI_PROVIDER || "anthropic",
      anthropicApiKey: optional("ANTHROPIC_API_KEY"),
      model: process.env.AI_MODEL || undefined,
    },
  };
}
