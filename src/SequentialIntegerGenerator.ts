import { GeneratorExhaustedError, InvalidConfigError } from './errors';

export interface IDGeneratorConfig {
  /**
   * The last value already considered "used". The first id returned by
   * `getId()` is `start + step`, not `start` itself. Defaults to `0`.
   */
  start?: number;
  /** The amount to advance by on each call to `getId()`. Must be a positive integer. Defaults to `1`. */
  step?: number;
  /** The inclusive upper bound of the sequence. Defaults to `Number.MAX_SAFE_INTEGER`. */
  end?: number;
}

type ResolvedConfig = Required<IDGeneratorConfig>;

/**
 * Produces a sequence of integers, advancing by a fixed step each time
 * `getId()` is called.
 *
 * Instances hold no I/O and no shared/global state, and every method is
 * synchronous, so a single instance is safe to call from anywhere within
 * one JS thread/event loop — there is no interleaving hazard to guard
 * against. It does **not** coordinate across Worker Threads or separate
 * processes; each of those gets its own independent instance and counter.
 */
class SequentialIntegerGenerator {
  private static DEFAULT_CONFIG: ResolvedConfig = {
    start: 0,
    step: 1,
    end: Number.MAX_SAFE_INTEGER
  };

  private readonly config: ResolvedConfig;
  private cursor: number;

  constructor(config?: IDGeneratorConfig) {
    this.config = this.resolveConfig(config);
    this.cursor = 0;
  }

  private resolveConfig(config: IDGeneratorConfig = {}): ResolvedConfig {
    const { end, start, step } = SequentialIntegerGenerator.DEFAULT_CONFIG;
    const resolved: ResolvedConfig = {
      end: config.end ?? end,
      step: config.step ?? step,
      start: config.start ?? start
    };

    for (const [key, value] of Object.entries(resolved) as Array<
      [keyof ResolvedConfig, number]
    >) {
      if (!Number.isInteger(value)) {
        throw new InvalidConfigError(
          `IDGeneratorConfig.${key} must be a finite integer, received ${value}`
        );
      }
    }

    if (resolved.step <= 0) {
      throw new InvalidConfigError('IDGeneratorConfig.step must be positive');
    }

    if (resolved.start > resolved.end) {
      throw new InvalidConfigError(
        'IDGeneratorConfig.start must not be greater than IDGeneratorConfig.end'
      );
    }

    return resolved;
  }

  /** The next id that would be returned by `getId()`, computed without accumulated floating-point drift. */
  private nextValue(): number {
    return this.config.start + this.config.step * (this.cursor + 1);
  }

  /**
   * Returns the next id in the sequence and advances the cursor.
   * @throws {GeneratorExhaustedError} once every id up to `end` has been returned.
   */
  getId(): number {
    const value = this.peek();
    this.cursor += 1;
    return value;
  }

  /**
   * Returns the next id in the sequence without advancing it.
   * @throws {GeneratorExhaustedError} once every id up to `end` has been returned.
   */
  peek(): number {
    const value = this.nextValue();
    if (value > this.config.end) {
      throw new GeneratorExhaustedError();
    }
    return value;
  }

  /** Whether calling `getId()` (or `peek()`) would succeed. */
  hasNext(): boolean {
    return this.nextValue() <= this.config.end;
  }

  /** Restarts the sequence from the original `start`. */
  reset(): void {
    this.cursor = 0;
  }
}

export { SequentialIntegerGenerator };
