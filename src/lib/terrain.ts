// Mount Royal's contour lines, drawn at build time from real elevation data.
import { COLUMNS, DATA, MARGIN, ROWS, SPACING } from "./mount-royal";

type Point = { x: number; y: number };

export const WIDTH = 1200;
export const HEIGHT = 900;

const samples = Uint8Array.from(atob(DATA), (c) => c.charCodeAt(0));

/** Metres above sea level at a sample point of the grid (column, row). */
const sample = (column: number, row: number) => samples[(row + MARGIN) * COLUMNS + column + MARGIN];

const round = (n: number) => Math.round(n * 10) / 10;

/** Closed smooth path: a curve through the midpoints of consecutive points. */
function toPath(points: Point[]): string {
  const mid = (a: Point, b: Point) => `${round((a.x + b.x) / 2)} ${round((a.y + b.y) / 2)}`;
  let d = `M${mid(points[points.length - 1], points[0])}`;
  points.forEach((p, i) => {
    d += `Q${round(p.x)} ${round(p.y)} ${mid(p, points[(i + 1) % points.length])}`;
  });
  return `${d}Z`;
}

/** Marching squares. The outer ring is forced low so every contour closes off-canvas. */
export function contour(level: number): string {
  const step = SPACING;
  const cols = COLUMNS;
  const rows = ROWS;
  const X = (i: number) => (i - MARGIN) * step;
  const Y = (j: number) => (j - MARGIN) * step;
  const z = Array.from({ length: rows }, (_, j) =>
    Array.from({ length: cols }, (_, i) =>
      i === 0 || j === 0 || i === cols - 1 || j === rows - 1 ? -1 : sample(i - MARGIN, j - MARGIN),
    ),
  );

  const points = new Map<string, Point>();
  const links = new Map<string, string[]>();
  const cross = (i: number, j: number, di: number, dj: number) => {
    const key = `${i},${j},${di}`;
    if (!points.has(key)) {
      const t = (level - z[j][i]) / (z[j + dj][i + di] - z[j][i]);
      points.set(key, { x: X(i) + di * t * step, y: Y(j) + dj * t * step });
    }
    return key;
  };
  const link = (a: string, b: string) => {
    links.set(a, [...(links.get(a) ?? []), b]);
    links.set(b, [...(links.get(b) ?? []), a]);
  };

  for (let j = 0; j < rows - 1; j++) {
    for (let i = 0; i < cols - 1; i++) {
      const [tl, tr, br, bl] = [z[j][i], z[j][i + 1], z[j + 1][i + 1], z[j + 1][i]].map((v) => v >= level);
      const hits: string[] = [];
      if (tl !== tr) hits.push(cross(i, j, 1, 0));
      if (tr !== br) hits.push(cross(i + 1, j, 0, 1));
      if (br !== bl) hits.push(cross(i, j + 1, 1, 0));
      if (bl !== tl) hits.push(cross(i, j, 0, 1));
      if (hits.length === 2) link(hits[0], hits[1]);
      if (hits.length === 4) {
        const centreHigh = (z[j][i] + z[j][i + 1] + z[j + 1][i + 1] + z[j + 1][i]) / 4 >= level;
        const pairs = centreHigh === tl ? [0, 1, 2, 3] : [0, 3, 1, 2];
        link(hits[pairs[0]], hits[pairs[1]]);
        link(hits[pairs[2]], hits[pairs[3]]);
      }
    }
  }

  let d = "";
  const seen = new Set<string>();
  for (const first of links.keys()) {
    if (seen.has(first)) continue;
    const ring: Point[] = [];
    let key: string | undefined = first;
    while (key) {
      seen.add(key);
      ring.push(points.get(key)!);
      key = links.get(key)!.find((k) => !seen.has(k));
    }
    if (ring.length > 12) d += toPath(ring);
  }
  return d;
}
