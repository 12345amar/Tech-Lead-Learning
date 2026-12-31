const { randomUUID } = require("node:crypto");
const pino = require("pino");

const logger = pino({ level: process.env.LOG_LEVEL || "info" });

function requestLogger(req, res, next) {
  const requestId = req.get("x-request-id") || randomUUID();
  const startedAt = process.hrtime.bigint();

  req.id = requestId;
  res.setHeader("x-request-id", requestId);

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - startedAt) / 1e6;
    logger.info({
      requestId,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs: Number(durationMs.toFixed(2))
    }, "HTTP request completed");
  });

  next();
}

module.exports = { requestLogger, logger };