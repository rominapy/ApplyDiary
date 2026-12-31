import cors from "cors";
import express from "express";
import { fileURLToPath } from "node:url";
import { accessSync } from "node:fs";
import authRouter from "./routes/auth.js";
import applicationsRouter from "./routes/applications.js";
import documentsRouter from "./routes/documents.js";
import discoverRouter from "./routes/discover.js";
import aiRouter from "./routes/ai.js";
import { env } from "./utils/env.js";
import { prisma } from "./utils/prisma.js";
import { verifyStorage } from "./utils/document-store.js";

const app = express();

app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true
  })
);
app.use(express.json());

app.get("/health", (_, res) => {
  res.json({ ok: true, service: "applydiary-api" });
});

app.use("/auth", authRouter);
app.use("/applications", applicationsRouter);
app.use("/documents", documentsRouter);
app.use("/discover", discoverRouter);
app.use("/ai", aiRouter);

if (process.env.SERVE_WEB === "true") {
  const root = new URL("../../web/dist/", import.meta.url);
  accessSync(fileURLToPath(new URL("index.html", root)));
  app.use(express.static(fileURLToPath(root)));
}

app.use((_, res) => {
  res.status(404).json({ message: "Not found" });
});

await verifyStorage();
const server = app.listen(env.port, () => {
  console.log(`ApplyDiary API running on http://localhost:${env.port}`);
});

async function shutdown(): Promise<void> {
  await prisma.$disconnect();
  server.close(() => {
    process.exit(0);
  });
}

process.on("SIGINT", () => {
  void shutdown();
});

process.on("SIGTERM", () => {
  void shutdown();
});
