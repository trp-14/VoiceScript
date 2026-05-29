import { Router, Request, Response } from "express";
import { subscriber, JOB_CHANNEL, isRedisAvailable } from "../lib/redis";

const router = Router();

router.get("/", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  if (!isRedisAvailable()) {
    res.write(`data: ${JSON.stringify({ type: "connected", redis: false })}\n\n`);
    req.on("close", () => res.end());
    return;
  }

  res.write(`data: ${JSON.stringify({ type: "connected", redis: true })}\n\n`);

  const onMessage = (_channel: string, message: string) => {
    res.write(`data: ${message}\n\n`);
  };

  subscriber.subscribe(JOB_CHANNEL);
  subscriber.on("message", onMessage);

  req.on("close", () => {
    subscriber.off("message", onMessage);
    subscriber.unsubscribe(JOB_CHANNEL);
    res.end();
  });
});

export default router;
