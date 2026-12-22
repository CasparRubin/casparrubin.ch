import { describe, expect, test } from "bun:test";

import { drawInitials } from "./initials";
import { EMPLOYERS } from "./site";

describe("drawInitials", () => {
  test("has a glyph for the initials of every employer", () => {
    for (const { initials } of EMPLOYERS) {
      expect(drawInitials(initials, false)).toHaveLength(7);
    }
  });

  test("lays letters out side by side or stacked", () => {
    const wide = drawInitials("ETH", false);
    expect([wide[0].length, wide.length]).toEqual([17, 7]);
    const stacked = drawInitials("ETH", true);
    expect([stacked[0].length, stacked.length]).toEqual([5, 23]);
  });

  test("rejects letters without a glyph", () => {
    expect(() => drawInitials("?", false)).toThrow();
  });
});
