import type { PixelArt } from "./pixel-art";

/** Letters on a 5 by 7 grid. Add a letter here before using it in initials. */
const GLYPHS: Record<string, PixelArt> = {
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
};

/** Initials as one drawing, side by side or stacked. */
export function drawInitials(initials: string, stacked: boolean): PixelArt {
  const glyphs = [...initials].map((letter) => {
    const glyph = GLYPHS[letter];
    if (!glyph) throw new Error(`No pixel glyph for "${letter}"`);
    return glyph;
  });
  if (stacked) {
    return glyphs.flatMap((glyph, i) => (i > 0 ? [".....", ...glyph] : glyph));
  }
  return glyphs[0].map((_, y) => glyphs.map((glyph) => glyph[y]).join("."));
}
