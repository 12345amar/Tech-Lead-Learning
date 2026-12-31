const { createClient } = require("redis");
const logger = require("pino")({ level: process.env.LOG_LEVEL || "info" });

const redisUrl = process.env.REDIS_URL;
const redisRequired = process.env.REDIS_REQUIRED === "true";

let client;
let connected = false;
let connecting;

async function connectRedis() {
  if (!redisUrl) {
    logger.warn("REDIS_URL is not configured; cache is disabled");
    if (redisRequired) throw new Error("Redis is required but REDIS_URL is missing");
    return null;
  }

  if (connected) return client;
  if (connecting) return connecting;

  connecting = (async () => {
    client = createClient({ url: redisUrl });
    client.on("error", (error) => {
      connected = false;
      logger.error({ err: error }, "Redis client error");
    });
    client.on("ready", () => {
      connected = true;
      logger.info("Redis connection ready");
    });
    client.on("end", () => {
      connected = false;
      logger.warn("Redis connection closed");
    });

    try {
      await client.connect();
      connected = true;
      return client;
    } catch (error) {
      connected = false;
      logger.error({ err: error }, "Unable to connect to Redis");
      try {
        if (client?.isOpen) await client.disconnect();
      } catch {
        // Preserve the original connection error.
      }
      client = undefined;
      if (redisRequired) throw error;
      return null;
    } finally {
      connecting = undefined;
    }
  })();

  return connecting;
}

function getRedis() {
  return connected && client?.isReady ? client : null;
}

async function closeRedis() {
  if (!client) return;
  try {
    if (client.isOpen) await client.quit();
  } finally {
    connected = false;
    client = undefined;
  }
}

module.exports = { connectRedis, getRedis, closeRedis, redisRequired };