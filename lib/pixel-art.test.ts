import { describe, expect, test } from "bun:test";

import { DOG, drawCake, GIRL, HEARTS, tileMask, toPath } from "./pixel-art";

describe("pixel art", () => {
  test("every drawing is a clean rectangle of cells", () => {
    for (const art of [DOG, HEARTS, GIRL]) {
      expect(new Set(art.map((row) => row.length)).size).toBe(1);
      expect(art.join("")).toMatch(/^[#.]+$/);
    }
  });

  test("joins neighboring cells into one run", () => {
    expect(toPath(["##.#"], 1, 2)).toBe("M1 2h2v1h-2zM4 2h1v1h-1z");
  });

  test("tiles leave one empty cell around the drawing", () => {
    expect(tileMask(["##"], 2)).toEndWith("0 0 / 8px 6px round");
  });

  test("the cake has one slice per year", () => {
    expect(drawCake(35).width).toBe(35 * 4);
    expect(drawCake(36).filling.length).toBeGreaterThan(
      drawCake(35).filling.length
    );
  });
});
