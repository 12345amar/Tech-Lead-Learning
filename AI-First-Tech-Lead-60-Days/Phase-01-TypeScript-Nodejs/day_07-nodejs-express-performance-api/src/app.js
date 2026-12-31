require("dotenv").config();

const express = require("express");
const userRoutes = require("./routes/userRoutes");
const { connectRedis, getRedis, closeRedis, redisRequired } = require("./config/redis");
const { requestLogger, logger } = require("./middleware/requestLogger");

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(requestLogger);

let ready = false;

app.get("/health/live", (req, res) => {
  res.status(200).json({ status: "alive" });
});

app.get("/health/ready", (req, res) => {
  const redisReady = Boolean(getRedis());
  const isReady = ready && (!redisRequired || redisReady);
  res.status(isReady ? 200 : 503).json({
    status: isReady ? "ready" : "not ready",
    dependencies: { redis: redisReady ? "connected" : "not connected" }
  });
});

app.use("/api/users", userRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  logger.error({
    err: error,
    requestId: req.id,
    method: req.method,
    path: req.originalUrl
  }, "Unhandled request error");

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode && error.statusCode < 500
      ? error.message
      : "Internal server error",
    requestId: req.id
  });
});

const port = Number(process.env.PORT || 3000);
let server;
let shuttingDown = false;

async function start() {
  await connectRedis();
  server = app.listen(port, () => {
    ready = true;
    logger.info({ port }, "API server started");
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  ready = false;
  logger.info({ signal }, "Graceful shutdown started");

  const forceExit = setTimeout(() => {
    logger.error("Shutdown deadline exceeded");
    process.exit(1);
  }, 10000);
  forceExit.unref();

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  try {
    await closeRedis();
    clearTimeout(forceExit);
    logger.info("Shutdown completed");
    process.exit(0);
  } catch (error) {
    logger.error({ err: error }, "Shutdown failed");
    process.exit(1);
  }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

start().catch((error) => {
  logger.fatal({ err: error }, "Application startup failed");
  process.exit(1);
});

module.exports = { app };