import { SequentialIntegerGenerator } from '../utils';

describe('SequentialIntegerGenerator class', () => {
  it('should return id of 1 generate with defaults (sart: 0, step: 1) if no argument is provided', () => {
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
    // were checked against different quantities. It also used to assert
    // nothing at all — the throwing call was wrapped in a bare
    // try/catch(){}, so it passed regardless of behavior.
    const generatorConfig = {
      start: 0,
      end: 5,
      step: 2
    };
    const generator = new SequentialIntegerGenerator(generatorConfig);
    expect(generator.getId()).toEqual(2);
    expect(generator.getId()).toEqual(4);
    expect(() => generator.getId()).toThrow('DB full!');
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
    expect(() => new SequentialIntegerGenerator({ step: 0 })).toThrow();
    expect(() => new SequentialIntegerGenerator({ step: -1 })).toThrow();
  });
});
