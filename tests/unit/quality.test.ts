import { describe, expect, it } from 'vitest';
import { FpsMeter, lowerIfSlow } from '../../src/render/quality';

describe('graphics quality', () => {
  it('steps down only when slow', () => {
    expect(lowerIfSlow('medium', 60)).toBe('medium');
    expect(lowerIfSlow('medium', 30)).toBe('low');
    expect(lowerIfSlow('low', 10)).toBe('low');
  });

  it('measures the average frame rate and ignores stalls', () => {
    const meter = new FpsMeter(1);
    let result: number | undefined;
    meter.sample(3);
    for (let i = 0; i < 31; i++) result ??= meter.sample(1 / 30);
    expect(result).toBeCloseTo(30);
  });
});
