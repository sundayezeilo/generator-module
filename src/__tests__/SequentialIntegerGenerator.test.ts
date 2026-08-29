import {
  GeneratorExhaustedError,
  InvalidConfigError,
  SequentialIntegerGenerator
} from '../index';

describe('SequentialIntegerGenerator class', () => {
  it('should return id of 1 generate with defaults (start: 0, step: 1) if no argument is provided', () => {
    const generator = new SequentialIntegerGenerator();
    const id = generator.getId();
    expect(id).toEqual(1);
  });

  it('should return the next ID with the right step', () => {
    const generatorConfig = {
      start: 0,
      end: 10,
      step: 2
    };
    const generator = new SequentialIntegerGenerator(generatorConfig);
    const id1 = generator.getId();
    const id2 = generator.getId();
    expect(id1).toEqual(2);
    expect(id2).toEqual(4);
  });

  it('should not have any side effect', () => {
    const generatorConfig = {
      start: 0,
      end: 10,
      step: 2
    };
    const firstGenerator = new SequentialIntegerGenerator(generatorConfig);
    const secondGenerator = new SequentialIntegerGenerator(generatorConfig);

    const id1 = firstGenerator.getId();
    const id2 = secondGenerator.getId();

    expect(id1).toEqual(id2);
  });

  it('should throw when id boundary is exceeded, and never yield past end', () => {
    // Regression test: this used to silently let a 6 through for end: 5,
    // because the loop bound (i <= end) and the yielded value (i + step)
    // were checked against different quantities.
    const generatorConfig = {
      start: 0,
      end: 5,
      step: 2
    };
    const generator = new SequentialIntegerGenerator(generatorConfig);
    expect(generator.getId()).toEqual(2);
    expect(generator.getId()).toEqual(4);
    expect(() => generator.getId()).toThrow(GeneratorExhaustedError);
  });

  it('should treat an explicitly-passed 0 the same as the default', () => {
    // Regression test: `start || defaultStart` used to silently discard an
    // explicit 0 (falsy) in favor of the default, before this was fixed to
    // use `??`.
    const withExplicitZero = new SequentialIntegerGenerator({ start: 0 });
    const withDefault = new SequentialIntegerGenerator({});
    expect(withExplicitZero.getId()).toEqual(withDefault.getId());
  });

  it('should reject a non-positive step instead of looping forever', () => {
    expect(() => new SequentialIntegerGenerator({ step: 0 })).toThrow(
      InvalidConfigError
    );
    expect(() => new SequentialIntegerGenerator({ step: -1 })).toThrow(
      InvalidConfigError
    );
  });

  it('should reject non-finite start/end/step', () => {
    expect(() => new SequentialIntegerGenerator({ start: NaN })).toThrow(
      InvalidConfigError
    );
    expect(() => new SequentialIntegerGenerator({ end: Infinity })).toThrow(
      InvalidConfigError
    );
    expect(() => new SequentialIntegerGenerator({ step: -Infinity })).toThrow(
      InvalidConfigError
    );
  });

  it('should reject non-integer start/end/step, since ids must be integers', () => {
    expect(() => new SequentialIntegerGenerator({ start: 0.5 })).toThrow(
      InvalidConfigError
    );
    expect(() => new SequentialIntegerGenerator({ end: 10.1 })).toThrow(
      InvalidConfigError
    );
    expect(() => new SequentialIntegerGenerator({ step: 0.1 })).toThrow(
      InvalidConfigError
    );
  });

  it('should reject a start greater than end up front, instead of only failing on first getId()', () => {
    expect(() => new SequentialIntegerGenerator({ start: 10, end: 5 })).toThrow(
      InvalidConfigError
    );
  });

  it('peek() should return the next id without consuming it', () => {
    const generator = new SequentialIntegerGenerator({ step: 3 });
    expect(generator.peek()).toEqual(3);
    expect(generator.peek()).toEqual(3);
    expect(generator.getId()).toEqual(3);
    expect(generator.peek()).toEqual(6);
  });

  it('peek() should throw once the sequence is exhausted', () => {
    const generator = new SequentialIntegerGenerator({ end: 1, step: 1 });
    expect(generator.getId()).toEqual(1);
    expect(() => generator.peek()).toThrow(GeneratorExhaustedError);
  });

  it('hasNext() should reflect whether ids remain, checkable before getId() throws', () => {
    const generator = new SequentialIntegerGenerator({ end: 2, step: 1 });
    expect(generator.hasNext()).toBe(true);
    generator.getId();
    expect(generator.hasNext()).toBe(true);
    generator.getId();
    expect(generator.hasNext()).toBe(false);
    expect(() => generator.getId()).toThrow(GeneratorExhaustedError);
  });

  it('reset() should restart the sequence from the original start', () => {
    const generator = new SequentialIntegerGenerator({ step: 1 });
    expect(generator.getId()).toEqual(1);
    expect(generator.getId()).toEqual(2);
    generator.reset();
    expect(generator.getId()).toEqual(1);
  });

  it('error classes should be instanceof Error and their own subclass', () => {
    const invalidConfigError = new InvalidConfigError('bad config');
    const exhaustedError = new GeneratorExhaustedError();

    expect(invalidConfigError).toBeInstanceOf(Error);
    expect(invalidConfigError).toBeInstanceOf(InvalidConfigError);
    expect(exhaustedError).toBeInstanceOf(Error);
    expect(exhaustedError).toBeInstanceOf(GeneratorExhaustedError);
  });

  it('produces a unique, gap-free id for every caller racing the same shared instance', async () => {
    // Proves the single-process concurrency guarantee under realistic
    // interleaving: many async callers, each scheduled at a random delay,
    // all calling getId() on one shared instance. Because every method is
    // synchronous (no `await` inside), no two calls can interleave with
    // each other regardless of the order the event loop wakes them in.
    const total = 200;
    const generator = new SequentialIntegerGenerator({ end: total, step: 1 });

    const callers = Array.from(
      { length: total },
      () =>
        new Promise<number>((resolve) => {
          setTimeout(() => resolve(generator.getId()), Math.random() * 5);
        })
    );

    const ids = await Promise.all(callers);
    const uniqueIds = [...new Set(ids)].sort((a, b) => a - b);

    expect(ids).toHaveLength(total);
    expect(uniqueIds).toEqual(Array.from({ length: total }, (_, i) => i + 1));
    expect(generator.hasNext()).toBe(false);
  });
});
