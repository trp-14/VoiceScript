import Redis from "ioredis";

const REDIS_URL = process.env.REDIS_URL ?? "redis://localhost:6379";

export const publisher = new Redis(REDIS_URL, { lazyConnect: true });
export const subscriber = new Redis(REDIS_URL, { lazyConnect: true });

publisher.on("error", () => {});
subscriber.on("error", () => {});

let redisAvailable = false;

export async function connectRedis() {
  try {
    await publisher.connect();
    await subscriber.connect();
    redisAvailable = true;
    console.log("Redis terhubung");
  } catch {
    console.warn("Redis tidak tersedia — real-time updates dinonaktifkan");
  }
}

export function isRedisAvailable() {
  return redisAvailable;
}

export const JOB_CHANNEL = "job:updates";

export async function publishJobUpdate(payload: object) {
  if (!redisAvailable) return;
  await publisher.publish(JOB_CHANNEL, JSON.stringify(payload));
}
