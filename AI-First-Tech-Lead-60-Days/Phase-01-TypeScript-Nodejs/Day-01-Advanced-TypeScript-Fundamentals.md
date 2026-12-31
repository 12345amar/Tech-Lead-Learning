# Day 01 — Advanced TypeScript Fundamentals

> **Goal:** Write reusable, type-safe TypeScript for backend and AI applications.  
> **Revision style:** Learn the bold rule, read the short snippet, then explain the interview answer aloud.

## 1. TypeScript in one minute

- TypeScript is a **statically typed superset of JavaScript**. It adds a type system and compiles to JavaScript.
- It catches many type errors during development, before runtime.
- Types are removed during compilation; TypeScript types do not validate external data at runtime.

```ts
let name: string = "Amar";
let experience: number = 10;
let isActive: boolean = true;
const skills: string[] = ["React", "Node.js", "TypeScript"];
```

**Interview:** TypeScript improves maintainability and tooling through static type checking, but runtime validation is still needed for API input and other external data.

## 2. Type inference

TypeScript can infer a variable's type from its initial value. Avoid adding annotations when inference is already clear.

```ts
let company = "TELUS"; // inferred as string
const count = 3;       // inferred as 3 (literal type)
```

## 3. `interface` vs `type`

Both can describe object shapes.

```ts
interface User {
  id: number;
  name: string;
}

type UserId = number;
type Status = "pending" | "completed";
```

- **interface:** commonly used for object contracts and class implementations; interfaces support declaration merging.
- **type:** supports aliases, unions, intersections, primitives, tuples and mapped/conditional types.
- Use either for many object shapes. Be consistent with the team's conventions.

**Interview:** An important difference is that interfaces can be reopened and merged; type aliases cannot be redeclared to merge.

## 4. Union and intersection types

**Union (`|`):** a value can be one of the listed types.

```ts
type AIRequestStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

let status: AIRequestStatus = "pending";
```

**Intersection (`&`):** a value must satisfy all combined type requirements.

```ts
type Identified = { id: number };
type Timestamped = { createdAt: Date };
type Entity = Identified & Timestamped;
```

**Remember:** Union means **OR**; intersection means **AND**.

## 5. Type narrowing

Type narrowing uses runtime checks or control flow to make a broad type more specific.

```ts
function displayId(id: string | number): string {
  if (typeof id === "string") {
    return id.toUpperCase();
  }
  return id.toString();
}
```

Common narrowing tools: `typeof`, `instanceof`, `in`, equality checks and discriminated unions.

**Interview:** Narrowing lets TypeScript safely expose operations available on the type proven in a particular branch.

## 6. Literal unions for controlled states

Use a string-literal union instead of unrestricted `string` when only known values are valid.

```ts
type AIRequestStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";
```

Now TypeScript rejects unsupported values such as `"success"`.

## 7. Exhaustive checking with `never`

Use `never` in a switch default branch to make missing cases a compile-time error.

```ts
function getStatusMessage(status: AIRequestStatus): string {
  switch (status) {
    case "pending": return "Request is waiting";
    case "processing": return "AI is generating a response";
    case "completed": return "Request completed successfully";
    case "failed": return "Request failed";
    case "cancelled": return "Request was cancelled";
    default: {
      const exhaustiveCheck: never = status;
      return exhaustiveCheck;
    }
  }
}
```

**Interview:** If a new union member is added and not handled, assigning the remaining value to `never` causes a type error. This makes state handling safer as systems evolve.

## 8. `any` vs `unknown`

- `any` turns off type checking for that value. Avoid it unless there is a deliberate reason.
- `unknown` accepts any value but requires validation or narrowing before use.

```ts
const raw: unknown = getExternalValue();

if (typeof raw === "string") {
  console.log(raw.toUpperCase());
}
```

**Interview:** Prefer `unknown` for data whose type is not yet known. It forces the developer to prove the type before using it; `any` bypasses that safety.

## 9. Generics

Generics let reusable code preserve the relationship between input and output types.

```ts
function getValue<T>(value: T): T {
  return value;
}

const text = getValue("Amar"); // string inferred
const age = getValue(35);      // number inferred
```

A generic API response contract can be reused for different data shapes:

```ts
interface APIResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

interface AIAnswer {
  answer: string;
  model: string;
  tokensUsed: number;
}

const response: APIResponse<AIAnswer> = {
  success: true,
  data: {
    answer: "TypeScript adds static type checking.",
    model: "example-model",
    tokensUsed: 150
  },
  message: "Response generated"
};

console.log(response.data.answer);
```

**Interview:** Generics provide reusable abstractions without losing type information. The type parameter connects the input and output types, unlike `any`.

## 10. Optional and readonly properties

```ts
interface AIUser {
  id: number;
  name: string;
  email?: string; // may be omitted
}

interface AIRequest {
  readonly requestId: number; // cannot be reassigned
  status: AIRequestStatus;
  errorMessage?: string;
}
```

- `?` means a property may be absent.
- `readonly` prevents reassignment through that property after initialization.
- `readonly` is a compile-time restriction; it does **not** freeze the object at runtime.
- Use `const` to prevent reassignment of a variable binding; properties of a `const` object can still change unless separately restricted.

**Important syntax:** `userId!: number` is a definite-assignment assertion used in class properties, not an interface property. In an interface write `userId: number`.

## 11. Combine the concepts — AI request contract

```ts
type AIRequestStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

interface AIRequest<T> {
  readonly requestId: number;
  userId: number;
  status: AIRequestStatus;
  errorMessage?: string;
  response?: T;
}

interface AIAnswer {
  answer: string;
  model: string;
  tokensUsed: number;
}

const request: AIRequest<AIAnswer> = {
  requestId: 101,
  userId: 1,
  status: "completed",
  response: {
    answer: "Generics preserve type information.",
    model: "example-model",
    tokensUsed: 120
  }
};
```

**Why is `response` optional?** A request can be pending or processing before an AI result exists. Once completed, it can contain a response. A failed request may instead contain an error message.

## 12. Quick interview revision

| Question | Interview-ready answer |
|---|---|
| What is TypeScript? | JavaScript with a static type system; it compiles to JavaScript. |
| Does TypeScript validate API data at runtime? | No. Validate untrusted data at runtime with schemas or explicit checks. |
| `interface` vs `type`? | Both describe shapes; interfaces can declaration-merge, while type aliases support unions and other type expressions. |
| Union vs intersection? | Union is one of the alternatives; intersection combines requirements. |
| What is narrowing? | Using checks and control flow to establish a more specific type. |
| `any` vs `unknown`? | `any` bypasses checking; `unknown` requires narrowing before use. |
| Why use generics? | To create reusable code while preserving type relationships. |
| What does `never` help with? | Representing impossible values and checking exhaustive branches. |
| `?` vs `readonly`? | Optional allows omission; readonly prevents reassignment through that property. |
| Does `readonly` freeze nested objects? | No. It is a compile-time restriction, not runtime immutability. |

## 13. Common mistakes to remember

- Prefer primitive `string`, `number` and `boolean` over wrapper types `String`, `Number` and `Boolean`.
- Do not use `any` just to silence a compiler error.
- Do not assume TypeScript types validate JSON received from an API.
- Do not use `!` as an interface property modifier.
- Do not confuse `const` with immutable object properties.
- Handle every member of important status unions; use `never` for exhaustive checking.

## 14. Day 01 self-check

Before moving on, make sure you can do these without copying:

- [ ] Define an interface and create a correctly typed object.
- [ ] Model a controlled status using a union.
- [ ] Narrow a `string | number` value.
- [ ] Explain `any` vs `unknown`.
- [ ] Write a generic function and a generic API response interface.
- [ ] Use optional and readonly properties correctly.
- [ ] Add exhaustive checking to a status switch.
- [ ] Explain why an AI response may be absent before completion.

**One-line memory hook:** TypeScript helps describe and check data shapes; narrowing proves what a value is; generics preserve types in reusable code; runtime validation protects application boundaries.
