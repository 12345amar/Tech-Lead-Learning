# Day 05 — Node.js Event-Driven Architecture & EventEmitter

> **Interview goal:** Explain how Node.js components communicate through events, how EventEmitter works, and when to use an in-process event versus a message broker.

![Node.js event-driven architecture](images/day-05-nodejs-event-driven-architecture.svg)

## 1. Event-Driven Architecture (EDA)

- **EDA** is a design pattern where components communicate by publishing and reacting to events.
- An **event** represents something that has happened, such as `userRegistered` or `orderPlaced`.
- A publisher emits an event; one or more subscribers/listeners react to it.
- This creates **loose coupling**: the publisher does not need to know each listener's implementation.

**Example:** After an order is placed, separate listeners can save an audit record, send a confirmation, and update analytics.

## 2. Node.js EventEmitter

- Node.js provides `EventEmitter` through the built-in `node:events` module.
- It is an **in-process** event mechanism: it works inside the same Node.js process.

| Method | Purpose |
|---|---|
| `on(event, listener)` | Register a listener |
| `emit(event, ...args)` | Trigger an event and pass data |
| `off(event, listener)` | Remove a listener |

```js
const { EventEmitter } = require("node:events");
const emitter = new EventEmitter();

emitter.on("userRegistered", (user) => {
  console.log(`Welcome ${user.name}`);
});

emitter.emit("userRegistered", { id: 101, name: "Amar" });
```

One event can have multiple listeners:

```js
emitter.on("orderPlaced", (order) => {
  console.log("Save order:", order.id);
});

emitter.on("orderPlaced", (order) => {
  console.log("Send confirmation:", order.id);
});

emitter.emit("orderPlaced", { id: 501 });
```

## 3. Listener execution: synchronous vs async

- `emit()` invokes listeners **synchronously**, in their registration order.
- An `async` listener returns a Promise, but `emit()` does **not** wait for that Promise to settle.
- Handle asynchronous listener failures deliberately; do not assume `emit()` catches rejected Promises.

```js
emitter.on("userRegistered", async (user) => {
  await saveUserData(user);
  console.log("Saved");
});

emitter.emit("userRegistered", { id: 101 });
console.log("Continues immediately");
```

**Important:** `captureRejections: true` can route rejected listener Promises to an error handler. It is not a substitute for a clear error-handling and retry strategy.

```js
const emitter = new EventEmitter({ captureRejections: true });

emitter.on("error", (error) => {
  console.error("Listener failed:", error.message);
});

emitter.on("processData", async () => {
  throw new Error("Processing failed");
});

emitter.emit("processData");
```

## 4. Remove listeners and avoid leaks

- Remove listeners when they are no longer needed.
- Use the **same function reference** with `off()` that was used with `on()`.
- Repeatedly registering listeners inside request handlers can cause duplicate work and memory growth.

```js
function handleOrder(order) {
  console.log("Order:", order.id);
}

emitter.on("orderPlaced", handleOrder);
emitter.off("orderPlaced", handleOrder);
```

## 5. EventEmitter vs message broker

| Feature | EventEmitter | Kafka / RabbitMQ / Pub/Sub |
|---|---|---|
| Scope | Same Node.js process | Across processes/services |
| Persistence | No built-in persistence | Depends on broker/configuration |
| Distributed communication | No | Yes |
| Typical use | Internal module events | Service-to-service messaging |

**Rule of thumb:** Use EventEmitter for local application events. Use a message broker when independent services need asynchronous communication, buffering, durable delivery, or decoupling across process boundaries.

## 6. Practical pattern — order events

```js
// order-service.js
const { EventEmitter } = require("node:events");
const orderEvents = new EventEmitter();

orderEvents.on("orderPlaced", (order) => {
  console.log("Saving order:", order.id);
});

orderEvents.on("orderPlaced", (order) => {
  console.log("Sending confirmation:", order.id);
});

orderEvents.on("orderPlaced", (order) => {
  console.log("Updating analytics:", order.id);
});

function placeOrder(order) {
  console.log("Order placed:", order.id);
  orderEvents.emit("orderPlaced", order);
}

placeOrder({ id: 501, total: 1200 });
```

**Production note:** This example is synchronous and in-memory. For real email delivery or cross-service workflows, consider a queue/message broker, idempotent consumers, retries, observability, and a strategy for handling failed work.

## 7. Quick interview answers

**Q: What is Event-Driven Architecture?**  
A: A pattern where components communicate by publishing events and subscribing to them. It reduces direct dependencies and helps separate responsibilities.

**Q: What is EventEmitter in Node.js?**  
A: A built-in in-process publish/subscribe mechanism from `node:events`, used to register listeners and emit named events.

**Q: Are EventEmitter listeners asynchronous?**  
A: No. Listeners are called synchronously by default in registration order. An async listener starts asynchronous work, but `emit()` does not await its Promise.

**Q: EventEmitter vs Kafka/RabbitMQ?**  
A: EventEmitter is local to one process. A message broker enables communication between independent processes or services and can provide persistence and delivery features depending on configuration.

**Q: Why remove listeners?**  
A: To avoid duplicate handling and prevent long-lived objects from retaining unnecessary listener references.

## 8. Revision checklist

- [ ] Explain publisher, event, listener/subscriber, and loose coupling.
- [ ] Demonstrate `on()`, `emit()`, and `off()`.
- [ ] Explain why `emit()` does not await async listeners.
- [ ] Explain how listener errors should be handled.
- [ ] Compare EventEmitter with a distributed message broker.
- [ ] Describe when to remove listeners and how duplicate listeners can happen.

## One-minute summary

**Event-driven architecture** lets components react to events instead of depending directly on each other. Node.js **EventEmitter** provides this pattern inside one process using `on()`, `emit()`, and `off()`. Listeners run synchronously by default; async listener Promises need deliberate error handling. For reliable communication across services, use a message broker where its delivery and persistence guarantees fit the design.

---

Further reading: [Node.js Events API](https://nodejs.org/api/events.html) · [Node.js error handling](https://nodejs.org/api/errors.html)