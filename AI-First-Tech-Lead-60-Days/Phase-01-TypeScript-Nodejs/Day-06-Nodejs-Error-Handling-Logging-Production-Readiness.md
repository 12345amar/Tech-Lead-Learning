# Day 06 — Node.js Error Handling, Logging & Production Readiness

> **Interview goal:** Explain how to handle failures consistently, protect API clients from internal details, observe production behaviour, and shut down services safely.

![Node.js error handling flow](images/day-06-nodejs-error-handling-flow.svg)

## 1. Error categories

| Category | Meaning | Examples |
|---|---|---|
| Operational | Expected runtime failure | Invalid input, timeout, unavailable database |
| Programmer | Bug in application logic | Undefined access, incorrect assumption |
| System | OS/runtime-level failure | Permission denied, socket error, file missing |

**Remember:** Handle expected operational failures deliberately. Fix programmer errors; do not hide them with broad catch-and-ignore logic.

## 2. Synchronous errors: `try/catch/finally`

- `try` runs code that may throw.
- `catch` handles a thrown error.
- `finally` runs whether the operation succeeds or fails; use it for cleanup.
- `throw` raises an error and transfers control to an error handler.

```js
try {
  throw new Error("User not found");
} catch (error) {
  console.error(error.message);
} finally {
  console.log("Cleanup completed");
}
```

## 3. Asynchronous errors

- With `async/await`, put `await` inside `try/catch` to catch a rejected Promise.
- With Promise chains, attach `.catch()`.
- A synchronous `try/catch` does not catch a Promise rejection that is not awaited or returned through that control flow.

```js
async function getUser(id) {
  try {
    return await userRepository.findById(id);
  } catch (error) {
    logger.error({ err: error, userId: id }, "User lookup failed");
    throw error; // Preserve failure for caller
  }
}
```

## 4. Custom application errors

- Custom errors give failures a consistent shape and HTTP status.
- Keep internal details in server logs; return safe messages to clients.

```js
class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}

class NotFoundError extends AppError {
  constructor(message = "Resource not found") {
    super(message, 404);
  }
}
```

## 5. Centralised Express error middleware

- Route handlers pass failures to one error middleware instead of duplicating response logic.
- Express error middleware has four parameters: `(err, req, res, next)`.
- Register it **after** routes.
- Express 5 automatically forwards rejected Promises from route handlers; Express 4 needs `next(err)` or an async wrapper.

```js
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;

  logger.error({
    err,
    method: req.method,
    path: req.path,
  }, "Request failed");

  res.status(status).json({
    success: false,
    message: err.isOperational
      ? err.message
      : "Internal server error",
  });
});
```

**Production rules:**
- Do not expose stack traces, SQL errors, tokens, or internal implementation details.
- Use correct HTTP status codes and a consistent response structure.
- Log the original error with context and a request/correlation ID.
- Do not silently swallow errors.

## 6. Logging

- Logs explain what happened and help diagnose incidents.
- Prefer structured JSON logs over unstructured text in production.
- Common Node.js logging libraries: **Pino** and **Winston**.

```js
const pino = require("pino");
const logger = pino();

logger.info({ requestId: "req-123" }, "Request received");
logger.warn({ durationMs: 1800 }, "Slow response");
logger.error({ err }, "Database operation failed");
```

| Level | Use |
|---|---|
| `debug` | Diagnostic detail |
| `info` | Normal application events |
| `warn` | Unexpected but recoverable condition |
| `error` | Operation failed |
| `fatal` | Critical failure |

**Remember:** Include useful context, but never log passwords, access tokens, or sensitive customer data.

## 7. Graceful shutdown

- A graceful shutdown stops new work, allows in-flight requests to finish, and releases resources before process exit.
- Common termination signals are `SIGTERM` (often used by platforms/orchestrators) and `SIGINT` (often from the terminal).

```js
const server = app.listen(3000);
let shuttingDown = false;

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info({ signal }, "Shutdown started");

  server.close(async (error) => {
    try {
      await database.close();
      await redis.quit();
      process.exit(error ? 1 : 0);
    } catch (closeError) {
      logger.error({ err: closeError }, "Shutdown failed");
      process.exit(1);
    }
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
```

**Production note:** Add a shutdown deadline so the process cannot wait forever. Stop background consumers and job intake too. `server.close()` stops accepting new connections and waits for active connections; production handling may also need a timeout and connection-draining strategy.

## 8. Health checks: liveness vs readiness

| Check | Question | Typical use |
|---|---|---|
| Liveness | Is the process alive and should it keep running? | Restart an unhealthy process |
| Readiness | Can this instance serve traffic now? | Add/remove instance from traffic |

```js
app.get("/health/live", (req, res) => {
  res.status(200).json({ status: "alive" });
});

app.get("/health/ready", async (req, res) => {
  const ready = await checkDatabase();
  res.status(ready ? 200 : 503).json({
    status: ready ? "ready" : "not ready",
  });
});
```

**Important:** Keep liveness lightweight and independent of downstream dependencies in most designs. Readiness can check whether critical dependencies are available to serve requests.

## 9. Quick interview answers

**Q: How do you design error handling in a Node.js API?**  
A: I use typed application errors, async error propagation, centralised Express middleware, safe client responses, and structured server-side logs with request context.

**Q: Operational vs programmer errors?**  
A: Operational errors are expected runtime failures such as timeouts or invalid input. Programmer errors indicate defects in the code and should be fixed rather than hidden.

**Q: Why centralised error middleware?**  
A: It gives consistent status codes and response formats, reduces duplicated controller logic, and provides one place for logging and error mapping.

**Q: Liveness vs readiness?**  
A: Liveness tells the platform whether the process should remain running. Readiness tells it whether the instance should receive traffic.

**Q: What is graceful shutdown?**  
A: Stop accepting new work, finish or drain in-flight work, close dependencies, and then exit within a controlled time limit.

## 10. Revision checklist

- [ ] Distinguish operational, programmer, and system errors.
- [ ] Use `try/catch/finally` correctly.
- [ ] Catch Promise rejections with `await`/`try/catch` or `.catch()`.
- [ ] Create and use a custom application error.
- [ ] Explain Express error middleware and Express 4 vs 5 async behaviour.
- [ ] Log structured context without exposing sensitive data.
- [ ] Explain graceful shutdown and resource cleanup.
- [ ] Explain liveness vs readiness probes.

## One-minute summary

**Catch → Classify → Log → Respond → Recover.** Catch failures at the right async boundary, classify expected and unexpected errors, log useful server-side context, return safe and consistent responses, and recover or shut down deliberately. Health checks and graceful shutdown make the service easier to operate in production.

---

Further reading: [Node.js Errors](https://nodejs.org/api/errors.html) · [Node.js Process signals](https://nodejs.org/api/process.html#signal-events) · [Express error handling](https://expressjs.com/en/guide/error-handling.html) · [Pino](https://getpino.io/)