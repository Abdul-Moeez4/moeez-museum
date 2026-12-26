import { describe, expect, it } from 'vitest';
import { daylightAt } from '../../src/world/daylight';

describe('daylight', () => {
  it('is bright at noon, dark at midnight and continuous', () => {
    expect(daylightAt(12).night).toBe(0);
    expect(daylightAt(0).night).toBe(1);
    expect(daylightAt(24)).toEqual(daylightAt(0));
    for (let h = 0.05; h < 24; h += 0.05) {
      expect(Math.abs(daylightAt(h).night - daylightAt(h - 0.05).night)).toBeLessThan(0.05);
    }
  });
});
