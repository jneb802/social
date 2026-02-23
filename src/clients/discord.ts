import { Client, GatewayIntentBits } from "discord.js";

export function createDiscordClient(token: string): Client {
  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
    ],
  });

  client.login(token);
  return client;
}
