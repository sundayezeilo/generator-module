# sequential-integer-generator

[![CI](https://github.com/sundayezeilo/generator-module/actions/workflows/ci.yml/badge.svg)](https://github.com/sundayezeilo/generator-module/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/sequential-integer-generator.svg)](https://www.npmjs.com/package/sequential-integer-generator)
[![license](https://img.shields.io/npm/l/sequential-integer-generator.svg)](./LICENSE)

A small, dependency-free sequential integer id generator with configurable
`start`/`step`/`end` bounds. Ships as CommonJS and ESM, with bundled
TypeScript types.

## Install

```sh
npm install sequential-integer-generator
```

## Usage

```ts
// ESM / TypeScript
import { SequentialIntegerGenerator } from 'sequential-integer-generator';

const generator = new SequentialIntegerGenerator({ start: 0, step: 1, end: 100 });
generator.getId(); // 1
generator.getId(); // 2
```

```js
// CommonJS
const { SequentialIntegerGenerator } = require('sequential-integer-generator');

const generator = new SequentialIntegerGenerator();
generator.getId(); // 1
```

## API

### `new SequentialIntegerGenerator(config?)`

| Option  | Type     | Default                  | Description                                                                 |
| ------- | -------- | ------------------------- | ----------------------------------------------------------------------------- |
| `start` | `number` | `0`                        | The last value already considered "used". **The first id returned is `start + step`, not `start` itself.** |
| `step`  | `number` | `1`                        | Amount to advance by on each call. Must be a positive integer.                |
| `end`   | `number` | `Number.MAX_SAFE_INTEGER`  | Inclusive upper bound of the sequence.                                        |

All three options must be finite integers, and `start` must not be greater
than `end`. Invalid config throws `InvalidConfigError` immediately, from the
constructor — not on the first `getId()` call.

### `generator.getId(): number`

Returns the next id and advances the sequence. Throws `GeneratorExhaustedError`
once every id up to `end` has been returned.

### `generator.peek(): number`

Returns the next id **without** advancing the sequence. Throws
`GeneratorExhaustedError` under the same condition as `getId()`.

### `generator.hasNext(): boolean`

Returns whether the sequence has at least one id left, so you can branch
ahead of time instead of relying on a `try`/`catch` around `getId()`.

### `generator.reset(): void`

Restarts the sequence back to the original `start`.

### Errors

Both error classes extend `Error` and are exported for `instanceof` checks:

```ts
import { InvalidConfigError, GeneratorExhaustedError } from 'sequential-integer-generator';
```

- `InvalidConfigError` — thrown by the constructor for an unusable config.
- `GeneratorExhaustedError` — thrown by `getId()`/`peek()` once `end` is reached.

## Concurrency

**Guaranteed: within a single process.** JavaScript executes on a single
thread, and every method on `SequentialIntegerGenerator` is fully
synchronous (no `await` inside them). That means a call always runs to
completion before any other JS code — including another call to the same
instance — can interleave with it, and a call that throws mutates nothing.
So sharing one instance across many concurrent callers in the same process
(e.g. concurrent request handlers in one Node server) can never produce a
duplicate or skipped id. This is enforced by a test that races 200
out-of-order async callers against one shared instance and asserts the
result is exactly `{1, ..., 200}` with no duplicates — see
[`src/__tests__/SequentialIntegerGenerator.test.ts`](./src/__tests__/SequentialIntegerGenerator.test.ts).
No locking is needed or provided, because none is needed.

**Not guaranteed, and out of scope for this module: across processes.**
Each [Worker Thread](https://nodejs.org/api/worker_threads.html), each
Node `cluster` worker, each horizontally-scaled server replica, and each
serverless invocation gets its own isolated module instance with its own
independent counter — there is no shared state between them. Running more
than one of those with the same config **will** produce colliding/duplicate
ids. If you need one counter shared across processes, you need external
coordination (a database sequence, `Redis INCR`, etc.) — that's a different
problem than what this module solves.

## Supported environments

Node.js `>=16`. The build has no runtime dependencies and no Node-specific
APIs, so it also runs in any modern JS environment (browsers, Deno,
Cloudflare Workers, etc.).

## License

[MIT](./LICENSE) © [sundayezeilo](https://github.com/sundayezeilo)
