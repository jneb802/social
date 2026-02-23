import { TwitterApi } from "twitter-api-v2";
import type { Config } from "../config.js";

export function createTwitterClient(config: Config["twitter"]): TwitterApi {
  return new TwitterApi({
    appKey: config.appKey,
    appSecret: config.appSecret,
    accessToken: config.accessToken,
    accessSecret: config.accessSecret,
  });
}
