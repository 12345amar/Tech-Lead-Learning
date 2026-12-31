# Day 04 — Node.js Buffers, Streams, Worker Threads & Memory

![Node.js Day 04 data flow diagram](images/day-04-nodejs-data-flow.svg)

> **Interview goal:** Explain how Node.js handles binary data, large files, CPU-heavy work, child processes, and memory efficiently.

## 1. Buffers

- A **Buffer** is a Node.js object for working with raw binary data (bytes).
- Use it for files, network packets, streams, and other data that is not plain text.
- `Buffer.from()` creates a buffer from existing data; `Buffer.alloc()` creates a zero-filled buffer.

```js
const buffer = Buffer.from("AI Engineering");

console.log(buffer);                 // Raw bytes
console.log(buffer.toString());      // AI Engineering
console.log(buffer.length);          // Number of bytes
console.log(buffer.toString().toUpperCase());
```

**Remember:** `buffer.length` is the number of bytes, not necessarily the number of characters. UTF-8 characters can use more than one byte.

## 2. Streams

- A **Stream** processes data in small chunks instead of loading the entire data set into memory.
- Streams are useful for large files, uploads/downloads, HTTP responses, and data transformation.

| Stream type | Purpose |
|---|---|
| Readable | Produces data |
| Writable | Receives data |
| Duplex | Reads and writes |
| Transform | Reads, transforms, and writes |

### Example: copy a large file

```js
const fs = require("node:fs");

const source = fs.createReadStream("input.mp4");
const destination = fs.createWriteStream("copy.mp4");

source.pipe(destination);
```

**Why not `fs.readFile()` for a 2 GB video?** `readFile()` buffers the whole file before its callback receives the data. A stream reads and forwards chunks, which usually keeps memory use much lower.

## 3. Backpressure

- **Backpressure** happens when data is produced faster than the destination can consume it.
- Without flow control, queued data can grow and use too much memory.
- `pipe()` manages flow between streams. Prefer `pipeline()` when you also want reliable error propagation and cleanup.

```js
const fs = require("node:fs");
const { pipeline } = require("node:stream/promises");

async function copyFile() {
  await pipeline(
    fs.createReadStream("input.mp4"),
    fs.createWriteStream("copy.mp4")
  );
}

copyFile().catch(console.error);
```

**Interview line:** Backpressure is a flow-control mechanism that prevents a fast readable stream from overwhelming a slower writable stream.

## 4. Worker Threads

- JavaScript callbacks normally execute on the main event-loop thread.
- CPU-heavy JavaScript can block that thread and delay requests.
- **Worker Threads** run JavaScript in separate threads and are useful for CPU-intensive work.
- Use a worker pool for repeated jobs; creating a new worker for every request adds overhead.
- For normal asynchronous I/O, prefer Node.js's built-in async APIs rather than adding workers unnecessarily.

```js
// main.js
const { Worker } = require("node:worker_threads");

const worker = new Worker("./worker.js");
worker.on("message", (result) => console.log("Result:", result));
worker.on("error", console.error);
worker.on("exit", (code) => {
  if (code !== 0) console.error(`Worker stopped with exit code ${code}`);
});
```

```js
// worker.js
const { parentPort } = require("node:worker_threads");

let total = 0;
for (let i = 0; i < 1_000_000; i++) total += i;
parentPort.postMessage(total);
```

## 5. Child Processes

- A **child process** runs as a separate operating-system process with its own memory space.
- Use it to run external commands or isolate work that needs a separate process.
- Communication with the parent can happen through standard I/O or IPC, depending on how the process is created.
- Do not pass untrusted input into shell command strings. Prefer `spawn()` or `execFile()` with argument arrays when possible.

```js
const { execFile } = require("node:child_process");

execFile("node", ["--version"], (error, stdout, stderr) => {
  if (error) return console.error(error);
  console.log(stdout.trim());
});
```

## 6. Memory Management

- Node.js uses memory for JavaScript objects, buffers, and other runtime resources.
- The **garbage collector (GC)** reclaims objects that are no longer reachable; collection is automatic, but not immediate.
- A **memory leak** occurs when an application keeps references to data it no longer needs.

**Common causes:**
- Unbounded caches or global collections.
- Event listeners that are never removed.
- Timers that are never cleared.
- Closures or long-lived objects retaining large data.

### Inspect memory

```js
const memory = process.memoryUsage();

console.log({
  rss: memory.rss,
  heapUsed: memory.heapUsed,
  heapTotal: memory.heapTotal,
  external: memory.external,
  arrayBuffers: memory.arrayBuffers,
});
```

- `heapUsed`: JavaScript heap currently in use.
- `heapTotal`: JavaScript heap allocated by V8.
- `rss`: total resident memory for the process.
- `external` / `arrayBuffers`: memory used outside the V8 heap, including Buffer-related memory.

**Production practice:** Track memory over time, investigate sustained growth, and use heap snapshots/profiling to find retained objects.

## 7. Quick Interview Answers

**Q: Buffer vs Stream?**  
A: A Buffer represents binary data in memory. A Stream processes data incrementally in chunks.

**Q: Why use streams for large files?**  
A: They avoid loading the entire file into memory and support efficient data flow.

**Q: What is backpressure?**  
A: It is flow control that slows or pauses a producer when the consumer cannot keep up.

**Q: Worker Threads vs Child Processes?**  
A: Worker Threads run JavaScript in separate threads and are useful for CPU-heavy JavaScript. Child processes run separate OS processes with separate memory spaces and are useful for external commands or process isolation.

**Q: Does garbage collection prevent all memory leaks?**  
A: No. Objects that remain reachable cannot be collected, even when the application no longer needs them.

## 8. Revision Checklist

- [ ] Explain what a Buffer is and demonstrate `Buffer.from()`.
- [ ] Name the four stream types.
- [ ] Explain why streams are suitable for large files.
- [ ] Define backpressure and explain `pipe()` / `pipeline()`.
- [ ] Choose Worker Threads for CPU-intensive JavaScript when appropriate.
- [ ] Explain when a child process is useful.
- [ ] Identify common memory-leak causes and interpret `process.memoryUsage()`.

## One-minute summary

**Buffers** hold binary data. **Streams** process data in chunks. **Backpressure** controls data flow. **Worker Threads** help keep CPU-heavy JavaScript off the main event loop. **Child processes** provide process-level isolation and run external commands. **Memory monitoring** helps detect leaks and keep Node.js services healthy.

---

Further reading: [Node.js Buffer](https://nodejs.org/api/buffer.html) · [Node.js Streams](https://nodejs.org/api/stream.html) · [Worker Threads](https://nodejs.org/api/worker_threads.html) · [Child Processes](https://nodejs.org/api/child_process.html) · [Process memory usage](https://nodejs.org/api/process.html#processmemoryusage)