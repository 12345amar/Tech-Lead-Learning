# Day 02 — Advanced TypeScript: Utility and Type-Level Tools

> **Goal:** Transform and reuse types safely instead of repeating object definitions.
> **Memory hook:** `keyof` gets keys; utility types reshape types; mapped types iterate over keys; conditional types choose types; `infer` extracts a type.

## 1. `keyof` — get an object's keys

`keyof T` creates a union of the property names of `T`.

```ts
interface User {
  id: number;
  name: string;
  email: string;
}

type UserKey = keyof User;
// "id" | "name" | "email"
```

Use it to make functions accept only valid property names:

```ts
function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const user = { id: 1, name: "Amar" };
const userName = getProperty(user, "name"); // string
// getProperty(user, "email"); // Error: not a key of this object
```

**Interview:** `keyof` creates a union of an object's keys. Combined with generics and `T[K]`, it enables type-safe property access.

## 2. Built-in utility types

Utility types transform an existing type. They are useful for API DTOs, update requests, views and configuration.

```ts
interface User {
  id: number;
  name: string;
  email?: string;
  isActive: boolean;
}
```

| Utility | What it does | Typical use |
|---|---|---|
| `Partial<T>` | Makes every property optional | PATCH/update input |
| `Required<T>` | Makes every property required | Complete settings |
| `Readonly<T>` | Makes every property readonly | Read-only view |
| `Pick<T, K>` | Keeps selected properties | Small response DTO |
| `Omit<T, K>` | Removes selected properties | Hide internal fields |
| `Record<K, V>` | Maps keys to a value type | Permissions/config map |

### Examples

```ts
type UpdateUser = Partial<User>;
const changes: UpdateUser = { name: "Amar" };

type CompleteUser = Required<User>;
// email is now required

type UserSnapshot = Readonly<User>;
// properties cannot be reassigned through this type

type UserSummary = Pick<User, "id" | "name">;
type PublicUser = Omit<User, "email">;

type Role = "admin" | "developer" | "tester";
type Permissions = Record<Role, string[]>;

const permissions: Permissions = {
  admin: ["read", "write", "delete"],
  developer: ["read", "write"],
  tester: ["read"]
};
```

**Important:** `Readonly<T>` is a TypeScript compile-time restriction. It does not freeze an object at runtime, and it is shallow for nested objects.

**Interview:** Utility types let us derive new contracts from existing types. For example, `Partial<User>` is useful for a PATCH payload because callers can send only the fields they want to change.

## 3. Mapped types — transform properties

Mapped types iterate over the keys of an existing type and create a new type.

```ts
interface User {
  id: number;
  name: string;
  email: string;
}

type OptionalUser = {
  [K in keyof User]?: User[K];
};
```

- `keyof User` produces the keys.
- `K` represents the current key.
- `User[K]` looks up the property's original value type.
- `?` adds optionality.

This is the core idea behind `Partial<T>`.

```ts
type Immutable<T> = {
  readonly [K in keyof T]: T[K];
};
```

**Interview:** Mapped types create a new type by iterating over an existing type's property keys and changing modifiers or value types.

## 4. Conditional types — choose a type based on a condition

Syntax:

```ts
type Result<T> = T extends string ? "String Type" : "Other Type";

type A = Result<string>; // "String Type"
type B = Result<number>; // "Other Type"
```

Read `T extends U ? X : Y` as: if `T` is assignable to `U`, choose `X`; otherwise choose `Y`.

**Important interview detail:** A conditional type with a naked type parameter distributes over unions.

```ts
type ToArray<T> = T extends unknown ? T[] : never;
type Values = ToArray<string | number>;
// string[] | number[]

type ToArrayTogether<T> = [T] extends [unknown] ? T[] : never;
type ValuesTogether = ToArrayTogether<string | number>;
// (string | number)[]
```

Wrapping the checked type in a tuple disables distribution.

## 5. `infer` — extract a type inside a conditional type

`infer` declares a type variable that TypeScript derives from a matched type pattern.

```ts
type ArrayItem<T> =
  T extends Array<infer Item> ? Item : T;

type A = ArrayItem<string[]>; // string
type B = ArrayItem<number>;   // number
```

Common practical example: extract a function's return type.

```ts
type GetReturn<T> =
  T extends (...args: never[]) => infer R ? R : never;

type Result = GetReturn<() => Promise<string>>;
// Promise<string>
```

TypeScript also provides the built-in `ReturnType<T>` utility for this common case.

**Interview:** `infer` lets a conditional type capture part of a matched type, such as an array element or function return type.

## 6. Put the concepts together — user management types

```ts
interface User {
  id: number;
  name: string;
  email: string;
  role: "admin" | "developer" | "tester";
  isActive: boolean;
}

type UpdateUser = Partial<Omit<User, "id">>;
type UserSummary = Pick<User, "id" | "name">;
type PublicUser = Omit<User, "email">;
type ReadonlyUser = Readonly<User>;
type UserPermissions = Record<User["role"], string[]>;

function getUserValue<K extends keyof User>(
  user: User,
  key: K
): User[K] {
  return user[key];
}
```

**Design note:** Excluding `id` from an update payload prevents a client from changing the identity field. In production, validate incoming data at runtime too; TypeScript types alone do not validate JSON.

## 7. Interview quick-fire

| Question | Strong, concise answer |
|---|---|
| What does `keyof` do? | Produces a union of an object's keys. |
| What is `T[K]`? | Indexed access type: the value type of key `K` on `T`. |
| `Partial` vs `Required`? | Makes all properties optional vs required. |
| `Pick` vs `Omit`? | Keeps selected keys vs excludes selected keys. |
| What does `Record` do? | Creates an object type with a defined key set and value type. |
| What are mapped types? | Types built by iterating over keys and transforming properties. |
| What are conditional types? | Type-level if/else expressions based on assignability. |
| What is distributive conditional typing? | A conditional type with a naked type parameter is applied to each union member. |
| What does `infer` do? | Captures a type from a matched pattern inside a conditional type. |
| Are utility types runtime functions? | No. They operate only in the type system and are erased from emitted JavaScript. |

## 8. Common mistakes

- `keyof` returns keys, not property values. Use `T[K]` to get a property's value type.
- `Pick` and `Omit` work with keys that belong to the source type.
- `Record` requires all keys when its key type is a finite union, unless the value type or key design says otherwise.
- `Partial<T>` is shallow; nested object properties do not automatically become optional.
- `Readonly<T>` is shallow and does not provide runtime immutability.
- Conditional types test assignability (`extends`), not runtime values.
- Type-level transformations do not replace runtime input validation.

## 9. Day 02 self-check

- [ ] Use `keyof` and `T[K]` in a generic property getter.
- [ ] Explain and use `Partial`, `Required`, `Readonly`.
- [ ] Explain and use `Pick`, `Omit`, `Record`.
- [ ] Write a mapped type using `[K in keyof T]`.
- [ ] Write a conditional type using `extends ? :`.
- [ ] Explain distributive conditional types.
- [ ] Use `infer` to extract an array element or function return type.
- [ ] Build the user-management type exercise without copying.

**One-line memory hook:** Extract keys with `keyof`; access values with `T[K]`; reshape with utility/mapped types; branch with conditional types; extract with `infer`.