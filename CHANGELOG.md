# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-08-29

### Added

- Initial public release of `sequential-integer-generator`.
- `SequentialIntegerGenerator` class with configurable `start`/`step`/`end`.
- `peek()`, `hasNext()`, and `reset()` methods.
- `InvalidConfigError` and `GeneratorExhaustedError` error classes.
- Dual ESM/CommonJS build with bundled TypeScript types.

### Fixed

- Config validation now rejects non-finite, non-integer, and out-of-order
  (`start > end`) bounds up front instead of failing confusingly on the
  first `getId()` call.
- An explicitly-passed `start: 0` is no longer silently discarded in favor
  of the default (was using `||`, now uses `??`).
- The sequence no longer yields one id past `end` at the boundary.
- `step` of `0` or a negative number is now rejected instead of causing the
  generator to loop forever.
