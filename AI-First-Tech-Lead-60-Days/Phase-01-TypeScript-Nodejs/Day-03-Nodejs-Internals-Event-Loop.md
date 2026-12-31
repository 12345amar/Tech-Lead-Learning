# Day 03 — Node.js Internals: Event Loop and Asynchronous Execution

> **Goal:** Explain how Node.js runs JavaScript, handles asynchronous I/O and keeps the main thread responsive.
> **Memory hook:** Call stack runs JS; runtime/OS handles async work; queues hold callbacks; event loop coordinates when callbacks run.

## Architecture at a glance

![Node.js simplified event loop architecture](./images/day-03-nodejs-event-loop.svg)

## 1. What is Node.js?

- Node.js is a JavaScript runtime built on the V8 engine.
- **V8** executes JavaScript.
- **libuv** provides the event loop and asynchronous I/O infrastructure, including a worker pool for selected tasks.
- The operating system handles many networking and I/O operations.
- JavaScript normally executes on one main event-loop thread, but Node.js can use additional threads and OS facilities.

**Interview answer:** Node.js is not simply a single-threaded runtime. JavaScript application code normally runs on the main thread, while asynchronous I/O and selected work can be handled by the OS and libuv worker pool.

## 2. Call Stack and execution

The call stack tracks currently executing functions. It follows **LIFO** (Last In, First Out).

```js
function first() {
  console.log("first");
  second();
}
function second() {
  console.log("second");
}
first();
```

Output:

```text
first
second
```

A long-running synchronous function blocks the JavaScript thread and prevents other JavaScript callbacks from running.

## 3. Synchronous vs asynchronous

```js
console.log("start");
setTimeout(() => console.log("timer"), 0);
console.log("end");
```

Output:

```text
start
end
timer
```

Asynchronous APIs let JavaScript continue while eligible work is handled elsewhere. A timer delay is a minimum threshold, not a guarantee that the callback runs at that exact time.

## 4. Event Loop phases

The Node.js event loop coordinates when eligible callbacks execute. The key phases are:

| Phase | Main purpose |
|---|---|
| Timers | Runs eligible `setTimeout` and `setInterval` callbacks |
| Pending callbacks | Runs certain deferred system/I/O callbacks |
| Idle / Prepare | Internal libuv work |
| Poll | Retrieves and processes I/O events; may wait for I/O |
| Check | Runs `setImmediate` callbacks |
| Close callbacks | Runs close-event callbacks, such as socket close handlers |

The loop repeats while the process has work. Promise microtasks and the Node.js next-tick queue are not event-loop phases; they are processed at specific points between callback execution.

**Interview answer:** The event loop is the mechanism that coordinates timers, I/O callbacks and other asynchronous work so Node.js can keep its main JavaScript thread available for new work.

## 5. Microtasks, timers and `process.nextTick()`

Important callback types:

- **Promise microtasks:** `.then()`, `.catch()`, `.finally()` and `queueMicrotask()`.
- **Next-tick queue:** Node.js `process.nextTick()` callbacks.
- **Event-loop callbacks:** timer, I/O and `setImmediate()` callbacks.

At the end of the current JavaScript operation, Node.js drains the next-tick queue before Promise microtasks. Microtasks are then drained before the event loop continues to another phase/callback.

```js
console.log("A");
setTimeout(() => console.log("B"), 0);
Promise.resolve().then(() => console.log("C"));
process.nextTick(() => console.log("D"));
console.log("E");
```

Output in a CommonJS script:

```text
A
E
D
C
B
```

**Caution:** Exact ordering can depend on the execution context and Node.js version. In particular, do not apply a simple universal rule to `process.nextTick()` versus Promise microtasks inside ES module top-level evaluation.

**Interview answer:** `process.nextTick()` is a Node-specific queue processed before the Promise microtask queue at the end of the current operation. Excessive recursive next-tick scheduling can starve I/O.

## 6. `setTimeout()` vs `setImmediate()`

- `setTimeout(fn, 0)` schedules a timer callback after its threshold has elapsed and when the timers phase can run it.
- `setImmediate(fn)` schedules a callback for the check phase.
- From top-level code, their relative order is not guaranteed in every situation.
- Inside an I/O callback, `setImmediate()` is normally executed before a `setTimeout(..., 0)` scheduled in that same callback.

```js
const fs = require("node:fs");

fs.readFile(__filename, () => {
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate"));
});
```

Expected ordering in this I/O callback example: `immediate` then `timeout`.

## 7. Blocking vs non-blocking I/O

**Blocking:** synchronous file operations stop the JavaScript thread until they finish.

```js
const fs = require("node:fs");
const text = fs.readFileSync("sample.txt", "utf8");
console.log(text);
```

**Non-blocking:** asynchronous file operations allow JavaScript to continue while the read completes.

```js
const fs = require("node:fs");

fs.readFile("sample.txt", "utf8", (err, text) => {
  if (err) {
    console.error(err);
    return;
  }
  console.log(text);
});
console.log("The read was started");
```

**Production impact:** A slow synchronous operation in a request handler can delay unrelated requests because they share the same JavaScript event-loop thread.

## 8. Concurrency vs parallelism

- **Concurrency:** multiple tasks make progress over overlapping periods. Node.js can manage many I/O operations without running all JavaScript simultaneously.
- **Parallelism:** tasks execute at the same instant on multiple CPU cores/threads.
- For CPU-heavy JavaScript, consider worker threads, separate processes or an external job service rather than blocking the event loop.

**Interview answer:** Node.js is effective for I/O-heavy workloads because it can coordinate many in-flight operations. CPU-heavy work can block the event loop unless moved to workers or separate services.

## 9. Common output pattern

```js
console.log("start");
Promise.resolve().then(() => console.log("promise"));
setTimeout(() => console.log("timer"), 0);
console.log("end");
```

Output:

```text
start
end
promise
timer
```

Reason: synchronous statements run first, then Promise microtasks, then the timer callback when its phase is reached.

## 10. Quick-fire interview revision

| Question | Interview-ready answer |
|---|---|
| What is Node.js? | A JavaScript runtime built on V8. |
| What is V8? | The JavaScript engine that compiles and executes JavaScript. |
| What is libuv? | Provides the event loop and asynchronous I/O infrastructure, including a worker pool for selected tasks. |
| Is Node.js single-threaded? | Main-thread JavaScript is usually single-threaded; runtime I/O, worker-pool tasks and worker threads provide additional concurrency/parallelism. |
| What is the call stack? | The LIFO structure tracking currently executing functions. |
| What is the event loop? | The mechanism coordinating eligible asynchronous callbacks with JavaScript execution. |
| Microtask vs timer callback? | Promise microtasks are processed before the loop proceeds to a later timer callback. |
| What is `process.nextTick()`? | A Node.js queue processed before Promise microtasks at the end of the current operation. |
| `setImmediate` vs `setTimeout(0)`? | Check-phase callback vs timer callback; top-level ordering is not guaranteed. |
| What is event-loop blocking? | Synchronous or CPU-heavy JavaScript prevents the main thread from processing other callbacks. |
| How do you handle CPU-heavy work? | Use worker threads, child processes or an external job-processing service. |

## 11. Common mistakes

- Do not say all asynchronous work runs in the libuv thread pool. Networking commonly uses OS event notification; selected tasks use the worker pool.
- Do not say Node.js has only one thread. The main JavaScript thread is usually single-threaded, but the runtime has other threads and mechanisms.
- Do not assume `setTimeout(fn, 0)` runs immediately.
- Do not assume `setTimeout(0)` always runs before or after `setImmediate()` from top-level code.
- Do not describe Promise callbacks as an event-loop phase.
- Avoid recursive `process.nextTick()` or endless microtask scheduling; they can starve I/O.
- Avoid synchronous file and CPU-heavy work in request handlers.

## 12. Day 03 self-check

- [ ] Explain V8, libuv and the main JavaScript thread.
- [ ] Draw and explain the call stack and event-loop flow.
- [ ] Name the event-loop phases and their purpose.
- [ ] Predict synchronous, next-tick, Promise and timer output in a CommonJS script.
- [ ] Explain why top-level `setImmediate()` and `setTimeout(0)` order is not guaranteed.
- [ ] Compare blocking and non-blocking file operations.
- [ ] Explain concurrency vs parallelism.
- [ ] Describe how to protect an API from CPU-heavy work.

**One-line memory hook:** Keep the event loop responsive: run short JavaScript tasks, use asynchronous I/O, understand callback scheduling, and move CPU-heavy work off the main thread.