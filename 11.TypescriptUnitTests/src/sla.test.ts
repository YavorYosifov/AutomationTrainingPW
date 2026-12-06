
// src/sla.test.ts
import { describe, test, expect } from 'vitest';
import { slaHours } from './sla';

describe('slaHours', () => {
  test('returns 4 hours for priority 1', () => {
    expect(slaHours(1)).toBe(4);
  });

    test('returns 24 hours for priority 3', () => {
    expect(slaHours(3)).toBe(24);
  });


    test('returns 72 hours for priority 5', () => {
    expect(slaHours(5)).toBe(72);
  });

  
});
