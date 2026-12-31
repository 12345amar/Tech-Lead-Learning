# Day 07 — Node.js Performance, Caching & Scalability

> **Interview goal:** Explain how to measure Node.js performance, reduce repeated work with caching, optimise APIs and databases, and scale services safely.

![Node.js performance and caching architecture](images/day-07-nodejs-performance-caching.svg)

## 1. Performance fundamentals

| Metric | Meaning |
|---|---|
| Latency | Time taken to complete an operation or request |
| Throughput | Requests or jobs completed per unit of time |
| CPU usage | Processor capacity consumed |
| Memory usage | RAM used by the process |

**Rule:** Measure first, identify the bottleneck, optimise the affected layer, then measure again. Do not optimise based on guesses.

## 2. Node.js performance bottlenecks

- JavaScript callbacks run on the main event-loop thread.
- CPU-heavy JavaScript and synchronous I/O can block that thread and delay unrelated requests.
- Common causes: large synchronous loops, sync file APIs, expensive JSON processing, inefficient queries and excessive network calls.
- Use Worker Threads or background workers for CPU-heavy work; use normal asynchronous APIs for I/O.

```js
const { Worker } = require("node:worker_threads");

const worker = new Worker("./worker.js");
worker.on("message", (result) => console.log(result));
worker.on("error", console.error);
```

## 3. Measure performance

```js
const { performance } = require("node:perf_hooks");

const start = performance.now();
await performWork();
console.log(`Elapsed: ${performance.now() - start} ms`);
```

- Track latency percentiles (especially p95/p99), throughput, error rate, CPU, memory and event-loop delay.
- Use profiling and APM tools to locate the slow layer: application, database, cache or network.

## 4. Caching and cache-aside

- A cache stores frequently requested data for faster reuse.
- **Cache hit:** value exists in cache. **Cache miss:** fetch from the source, then populate the cache.
- **Cache-aside:** application checks cache → loads from database on miss → stores the result with a TTL.

```js
async function getUser(id) {
  const key = `user:${id}`;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);

  const user = await repository.findById(id);
  if (user) {
    await redis.set(key, JSON.stringify(user), { EX: 300 });
  }
  return user;
}
```

**TTL (Time To Live)** controls how long a cache entry remains valid. Here, `EX: 300` means five minutes.

### Cache invalidation

- When data changes, update or delete the related cache key.
- Otherwise, callers may receive stale data.
- Consider cache stampedes, hot keys, memory limits and what happens when Redis is unavailable.

## 5. Redis

- Redis is an in-memory data store often used for cache, sessions, counters, queues and real-time data.
- Common structures: String, Hash, List, Set, Sorted Set and Stream.
- Keep Redis connection handling and error monitoring centralised.

## 6. API optimisation

| Technique | Benefit |
|---|---|
| Pagination | Limits records returned in one response |
| Caching | Avoids repeated source lookups |
| Compression | Reduces response bytes |
| Select required fields | Reduces database and network work |
| Rate limiting | Protects service capacity |
| Connection pooling | Reuses database connections |

Offset pagination example:

```js
const limit = 20;
const page = Math.max(1, Number(req.query.page) || 1);
const offset = (page - 1) * limit;
const rows = await repository.list({ limit, offset });
```

For very large or frequently changing datasets, cursor pagination can be more efficient and stable than large OFFSET values.

## 7. Database performance

- Index columns that are frequently used in selective filters, joins or ordering, based on query plans and workload.
- Indexes speed up suitable reads but use storage and add write overhead.
- Use `EXPLAIN` / execution plans to verify whether an index helps.
- Use connection pools to reuse connections and limit concurrent database sessions.

```sql
CREATE INDEX idx_users_email ON users(email);

EXPLAIN SELECT id, name FROM users WHERE email = 'user@example.com';
```

## 8. Scaling and load balancing

| Vertical scaling | Horizontal scaling |
|---|---|
| Add CPU/RAM to one machine | Add more application instances |
| Simple initially | Requires distributed-system considerations |
| Has machine limits | Can scale across machines |

- A load balancer distributes requests across healthy application instances.
- Keep application instances stateless where possible.
- Store shared sessions/cache outside an individual process when multiple instances need the same data.
- Consider database capacity, connection limits, queues and downstream dependencies—not only web-server count.

## 9. Quick interview answers

**Q: How do you improve Node.js API performance?**  
A: Measure latency and resource usage, identify the bottleneck, then optimise the relevant layer—event loop, database, network or cache. Validate the improvement with load tests and production metrics.

**Q: What is cache-aside?**  
A: The application checks the cache first. On a miss, it reads from the source, stores the result with a TTL, and returns it.

**Q: What is cache invalidation?**  
A: Updating or deleting cache entries when source data changes so stale values are not served beyond the accepted consistency window.

**Q: Why use Redis?**  
A: Redis is an in-memory data store commonly used for low-latency caching and shared data such as sessions and counters.

**Q: Vertical vs horizontal scaling?**  
A: Vertical scaling increases resources on one machine; horizontal scaling adds more instances and distributes load.

**Q: How would you support 10,000 concurrent users?**  
A: First define workload and SLOs, then load-test. Use stateless app instances behind a load balancer, efficient async I/O, cache where appropriate, pagination, tuned DB pools/indexes, rate limits, queues for background work and end-to-end monitoring.

## 10. Revision checklist

- [ ] Explain latency, throughput, CPU and memory.
- [ ] Identify event-loop blocking and CPU-heavy work.
- [ ] Measure latency and profile bottlenecks.
- [ ] Explain cache hit, cache miss, cache-aside and TTL.
- [ ] Explain cache invalidation and stale data.
- [ ] Use pagination and select only required fields.
- [ ] Explain indexes and connection pooling.
- [ ] Compare vertical and horizontal scaling.
- [ ] Explain load balancing and stateless application instances.

## One-minute summary

**Measure → Find the bottleneck → Optimise → Load-test → Monitor.** Node.js performance depends on keeping the event loop responsive, optimising database/network work, using caching for suitable repeated reads, controlling resource usage and scaling with stateless instances behind a load balancer.

---

**Practical project:** [Day 07 Node.js + Express Performance API](day_07-nodejs-express-performance-api/README.md)

Further reading: [Node.js Performance Hooks](https://nodejs.org/api/perf_hooks.html) · [Node.js Worker Threads](https://nodejs.org/api/worker_threads.html) · [Redis Documentation](https://redis.io/docs/latest/) · [Express](https://expressjs.com/)