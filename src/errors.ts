/**
 * Thrown by the {@link SequentialIntegerGenerator} constructor when the
 * supplied config is not a usable sequence (non-finite/non-integer bounds,
 * a non-positive step, or a `start` greater than `end`).
 */
export class InvalidConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidConfigError';
    Object.setPrototypeOf(this, InvalidConfigError.prototype);
  }
}

/**
 * Thrown by {@link SequentialIntegerGenerator#getId} and
 * {@link SequentialIntegerGenerator#peek} once the sequence has produced
 * every id up to (and including) `end`.
 */
export class GeneratorExhaustedError extends Error {
  constructor(message = 'Sequence exhausted: no ids remain up to `end`') {
    super(message);
    this.name = 'GeneratorExhaustedError';
    Object.setPrototypeOf(this, GeneratorExhaustedError.prototype);
  }
}
