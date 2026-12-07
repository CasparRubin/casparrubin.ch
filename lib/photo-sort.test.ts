import { describe, expect, test } from "bun:test";

import {
  SLICE_COUNT,
  countMinSwaps,
  createScrambledOrder,
  isSorted,
  swapSlices,
} from "./photo-sort";

describe("photo-sort", () => {
  test("detects sorted vs unsorted permutations", () => {
    expect(isSorted([0, 1, 2, 3])).toBe(true);
    expect(isSorted([0, 2, 1, 3])).toBe(false);
    expect(isSorted([3, 2, 1, 0])).toBe(false);
  });

  test("computes exact minimum swaps via cycle decomposition", () => {
    expect(countMinSwaps([0, 1, 2, 3])).toBe(0);
    expect(countMinSwaps([1, 0, 2, 3])).toBe(1);
    expect(countMinSwaps([1, 0, 3, 2])).toBe(2);
    expect(countMinSwaps([1, 2, 0, 3])).toBe(2);
    expect(countMinSwaps([1, 2, 3, 0])).toBe(3);
  });

  test("swaps two slice positions immutably", () => {
    const original = [2, 0, 3, 1];
    const swapped = swapSlices(original, 0, 2);
    expect(swapped).toEqual([3, 0, 2, 1]);
    expect(original).toEqual([2, 0, 3, 1]);
  });

  test("creates non-trivial scrambled permutations requiring >= 2 swaps", () => {
    for (let seed = 0; seed < 10; seed++) {
      let state = seed + 1;
      const rng = () => {
        state = (state * 48271) % 2147483647;
        return state / 2147483647;
      };
      const order = createScrambledOrder(SLICE_COUNT, { minSwaps: 2, rng });
      expect(order).toHaveLength(SLICE_COUNT);
      expect([...order].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
      expect(isSorted(order)).toBe(false);
      expect(countMinSwaps(order)).toBeGreaterThanOrEqual(2);
    }
  });
});
