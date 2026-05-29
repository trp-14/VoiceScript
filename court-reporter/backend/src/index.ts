import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { connectRedis } from "./lib/redis";
import jobsRouter from "./routes/jobs.routes";
import reportersRouter from "./routes/reporters.routes";
import editorsRouter from "./routes/editors.routes";
import sseRouter from "./routes/sse.routes";

const app = express();
const PORT = process.env.PORT ?? 3001;

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

app.use("/api/jobs", jobsRouter);
app.use("/api/reporters", reportersRouter);
app.use("/api/editors", editorsRouter);
app.use("/api/stream", sseRouter);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

// Global error handler
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

connectRedis().then(() => {
  app.listen(PORT, () => {
    console.log(`Backend berjalan di http://localhost:${PORT}`);
  });
});
