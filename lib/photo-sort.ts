export const SLICE_COUNT = 4;

/**
 * Returns true if the permutation is in ascending sorted order [0, 1, ..., n-1].
 */
export function isSorted(order: readonly number[]): boolean {
  for (let i = 0; i < order.length; i++) {
    if (order[i] !== i) return false;
  }
  return true;
}

/**
 * Computes the exact minimum number of pairwise swaps required to sort a
 * permutation of 0..n-1 using disjoint cycle decomposition: minSwaps = n - cycles.
 */
export function countMinSwaps(order: readonly number[]): number {
  const n = order.length;
  const visited = new Array<boolean>(n).fill(false);
  let cycles = 0;

  for (let i = 0; i < n; i++) {
    if (visited[i]) continue;
    cycles++;
    let current = i;
    while (!visited[current]) {
      visited[current] = true;
      current = order[current]!;
    }
  }

  return n - cycles;
}

/**
 * Returns a new array with elements at indices `a` and `b` swapped.
 */
export function swapSlices(
  order: readonly number[],
  a: number,
  b: number
): number[] {
  const next = [...order];
  if (a === b || a < 0 || b < 0 || a >= next.length || b >= next.length) {
    return next;
  }
  [next[a], next[b]] = [next[b]!, next[a]!];
  return next;
}

/**
 * Generates a shuffled slice order guaranteed to require at least `minSwaps`
 * (default 2) pairwise swaps to restore.
 */
export function createScrambledOrder(
  count = SLICE_COUNT,
  options?: { minSwaps?: number; rng?: () => number }
): number[] {
  const rng = options?.rng ?? Math.random;
  const targetMinSwaps = Math.min(options?.minSwaps ?? 2, count - 1);

  for (let attempt = 0; attempt < 24; attempt++) {
    const order = Array.from({ length: count }, (_, i) => i);
    for (let i = count - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [order[i], order[j]] = [order[j]!, order[i]!];
    }
    if (countMinSwaps(order) >= targetMinSwaps) {
      return order;
    }
  }

  // Deterministic cyclic shift fallback (exact n - 1 swaps).
  return Array.from({ length: count }, (_, i) => (i + 1) % count);
}
