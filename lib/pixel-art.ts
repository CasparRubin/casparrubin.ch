/** Rows of cells, where "#" is filled. All rows have the same length. */
export type PixelArt = readonly string[];

/** SVG path of the filled cells, moved by whole cells if needed. */
export function toPath(art: PixelArt, left = 0, top = 0) {
  let path = "";
  art.forEach((row, y) => {
    // Neighboring cells are joined so that no seams show between them.
    for (const run of row.matchAll(/#+/g)) {
      const length = run[0].length;
      path += `M${left + run.index} ${top + y}h${length}v1h-${length}z`;
    }
  });
  return path;
}

/**
 * CSS mask that fills an area with small copies of a drawing. The browser scales
 * the copies slightly so that only whole ones show.
 */
export function tileMask(art: PixelArt, cell = 2) {
  // One empty cell on every side keeps the copies apart.
  const width = art[0].length + 2;
  const height = art.length + 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" shape-rendering="crispEdges"><path d="${toPath(art, 1, 1)}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 0 0 / ${width * cell}px ${height * cell}px round`;
}

export const DOG: PixelArt = [
  "...............#####..",
  "#.............#.##.###",
  "#.............#.######",
  "##............#.####..",
  ".#################....",
  "..################....",
  "..################....",
  "..##.#.......#.##.....",
  "..##.#.......#.##.....",
];

export const HEARTS: PixelArt = [
  "..##...##.....##...##..",
  ".####.####...#..#.#..#.",
  "###########.#....#....#",
  "###########.#.........#",
  ".#########...#.......#.",
  "..#######.....#.....#..",
  "...#####.......#...#...",
  "....###.........#.#....",
  ".....#...........#.....",
];

export const GIRL: PixelArt = [
  "....#########....",
  "##.###########.##",
  "#######...#######",
  "##.##.#...#.##.##",
  "#..##.......##..#",
  "...##.#...#.##...",
  "...##..###..##...",
  "....##.....##....",
  ".....#######.....",
];

const ICING: PixelArt = [
  "....",
  "....",
  ".#..",
  ".#..",
  "####",
  "####",
  "##..",
  "....",
  "####",
];

/** Candle flame on top, sponge showing below the icing. */
const FILLING: PixelArt = [
  ".#..",
  "....",
  "....",
  "....",
  "....",
  "....",
  "..##",
  "####",
  "....",
];

/** A cake with one slice and one candle per year of age. */
export function drawCake(years: number) {
  const slice = ICING[0].length;
  let icing = "";
  let filling = "";
  for (let year = 0; year < years; year++) {
    icing += toPath(ICING, year * slice);
    filling += toPath(FILLING, year * slice);
  }
  return { width: years * slice, height: ICING.length, icing, filling };
}
