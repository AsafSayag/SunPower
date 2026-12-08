/* The coverage map's country (ProjectsMap, on the home page and the knowledge centre): a picture of
   Israel as a relief model cut from a slab of sky blue, /media/israel-relief.webp, with its shadow.
   The model's shape is drawn freely, not to a map projection, so a place is found on it by
   landmarks: `place` bends the globe onto the picture through the pairs in MARKS, and `spread`
   then moves points that stand too close a little apart.

   All positions are in the picture's own pixels, measured from the corner of the box round the
   country itself (RELIEF.w by RELIEF.h); the picture file is larger than that box, by its shadow. */

export const RELIEF = {
  w: 508,
  h: 1131,
  // the picture file, placed over the box: its corner and its size, in the same pixels
  img: { src: "/media/israel-relief.webp", x: -16, y: -4, w: 628, h: 1208 },
};

/** Landmarks: a place on the globe (lon, lat) and where the picture shows it (x, y). */
const MARKS: [number, number, number, number][] = [
  // the coast, from the Gaza border north
  [34.27, 31.22, 4, 480], [34.4, 31.47, 60, 429], [34.63, 31.8, 125, 369], [34.76, 32.06, 174, 319],
  [34.85, 32.33, 211, 252], [34.89, 32.5, 231, 209], [34.93, 32.7, 256, 152], [34.96, 32.83, 266, 122],
  [35.07, 32.87, 294, 102], [35.07, 32.92, 298, 92], [35.1, 33.09, 307, 69],
  // the northern border, the Hermon and the Golan
  [35.3, 33.1, 356, 64], [35.5, 33.1, 401, 59], [35.58, 33.28, 436, 24], [35.82, 33.3, 478, 7],
  [35.9, 32.85, 504, 112], [35.78, 32.72, 466, 152],
  // the Sea of Galilee, the Jordan, the Dead Sea and the Arava, down to Eilat
  [35.59, 32.8, 427, 115], [35.57, 32.62, 431, 162], [35.57, 32.4, 432, 234], [35.55, 32.0, 428, 312],
  [35.52, 31.76, 416, 362], [35.47, 31.5, 374, 432], [35.45, 31.25, 366, 487], [35.42, 31.1, 382, 532],
  [35.4, 30.95, 378, 567], [35.3, 30.8, 356, 592], [35.18, 30.55, 316, 652], [35.15, 30.3, 281, 742],
  [35.07, 30.0, 266, 867], [35.02, 29.75, 236, 972], [34.95, 29.52, 188, 1090],
  // the Egyptian border
  [34.39, 30.88, 51, 592], [34.55, 30.4, 91, 732], [34.74, 29.95, 144, 862], [34.87, 29.6, 171, 1022],
];

/** For every 8 pixels down the box, the span across it (from, to) where a point may stand: on the
    model's top face, clear of its rim and its side walls. */
const SPANS = [
  0, 0, 0, 0, 0, 0, 467, 470, 448, 472, 426, 476, 419, 478, 415, 480, 408, 488, 399, 494, 373, 495, 312, 491, 309, 486, 309, 484, 306, 482,
  300, 472, 290, 453, 272, 436, 270, 427, 268, 421, 265, 419, 264, 418, 260, 418, 258, 416, 255, 416, 251, 416, 249, 416, 246, 416, 242, 417,
  239, 422, 235, 422, 231, 420, 226, 418, 222, 415, 218, 415, 212, 415, 206, 415, 202, 415, 197, 415, 192, 415, 186, 417, 180, 419, 174, 420,
  168, 409, 162, 396, 156, 388, 149, 380, 142, 374, 135, 372, 128, 369, 120, 367, 112, 365, 103, 364, 94, 363, 84, 363, 74, 363, 64, 363, 52, 365,
  40, 366, 30, 366, 19, 366, 21, 365, 26, 365, 29, 365, 32, 365, 36, 365, 39, 368, 42, 371, 46, 366, 49, 361, 53, 359, 57, 354, 60, 343, 62, 338,
  62, 333, 64, 329, 66, 325, 70, 323, 76, 322, 80, 320, 85, 313, 88, 306, 92, 304, 95, 299, 97, 294, 97, 291, 97, 288, 99, 284, 99, 278, 99, 276,
  99, 274, 99, 272, 98, 271, 103, 271, 112, 271, 118, 271, 122, 271, 125, 269, 127, 264, 130, 262, 132, 262, 135, 262, 139, 262, 142, 262, 145, 264,
  146, 265, 149, 264, 152, 263, 154, 258, 157, 253, 158, 248, 160, 244, 161, 240, 162, 239, 163, 238, 163, 238, 164, 237, 167, 235, 170, 234,
  174, 234, 176, 234, 179, 233, 181, 228, 183, 222, 185, 219, 187, 216, 187, 213, 187, 212, 187, 211, 187, 209, 187, 206, 186, 203, 185, 201,
  185, 196, 190, 191,
];
// The Sea of Galilee, a hollow in the model: points keep off it.
const LAKE: [number, number] = [427, 115];
const LAKE_R = 34; // how far from its middle

/* A thin-plate spline through the landmarks: exact at each of them and smooth between. */
const km = (lon: number, lat: number): [number, number] => [lon * 94, lat * 111];
const kernel = (d2: number) => (d2 ? d2 * Math.log(d2) : 0);
const SRC = MARKS.map(([lon, lat]) => km(lon, lat));
const WEIGHTS = (() => {
  const n = SRC.length;
  const size = n + 3;
  const m = Array.from({ length: size }, () => new Float64Array(size + 2));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) m[i][j] = kernel((SRC[i][0] - SRC[j][0]) ** 2 + (SRC[i][1] - SRC[j][1]) ** 2);
    m[i][n] = m[n][i] = 1;
    m[i][n + 1] = m[n + 1][i] = SRC[i][0];
    m[i][n + 2] = m[n + 2][i] = SRC[i][1];
    m[i][size] = MARKS[i][2];
    m[i][size + 1] = MARKS[i][3];
  }
  // Gaussian elimination, the larger pivot first
  for (let c = 0; c < size; c++) {
    let p = c;
    for (let r = c + 1; r < size; r++) if (Math.abs(m[r][c]) > Math.abs(m[p][c])) p = r;
    [m[c], m[p]] = [m[p], m[c]];
    for (let r = 0; r < size; r++) {
      if (r === c) continue;
      const f = m[r][c] / m[c][c];
      if (f) for (let k = c; k < size + 2; k++) m[r][k] -= f * m[c][k];
    }
  }
  return m.map((row, i) => [row[size] / row[i], row[size + 1] / row[i]]);
})();

/** Where the picture shows a place on the globe. */
export function place(lon: number, lat: number): [number, number] {
  const [px, py] = km(lon, lat);
  const n = SRC.length;
  let x = WEIGHTS[n][0] + WEIGHTS[n + 1][0] * px + WEIGHTS[n + 2][0] * py;
  let y = WEIGHTS[n][1] + WEIGHTS[n + 1][1] * px + WEIGHTS[n + 2][1] * py;
  for (let i = 0; i < n; i++) {
    const u = kernel((px - SRC[i][0]) ** 2 + (py - SRC[i][1]) ** 2);
    x += WEIGHTS[i][0] * u;
    y += WEIGHTS[i][1] * u;
  }
  return [x, y];
}

/** The nearest spot to (x, y) on the model's top face. */
function onFace(x: number, y: number): [number, number] {
  let best: [number, number] = [x, y];
  let least = Infinity;
  for (let row = 0; row < SPANS.length / 2; row++) {
    const [from, to] = [SPANS[row * 2], SPANS[row * 2 + 1]];
    if (!to) continue; // no room in this row
    const nx = Math.max(from, Math.min(to, x));
    const ny = Math.max(row * 8 - 4, Math.min(row * 8 + 4, y));
    const d = (nx - x) ** 2 + (ny - y) ** 2;
    if (d < least) [best, least] = [[nx, ny], d];
  }
  return best;
}

/** The points, moved apart where two stand closer than `gap`: each pair pushes off a little, turn
    after turn, and every point stays on the model's face and off the lake. The order of the
    points among themselves (who is north of whom, who is nearer the coast) is kept as far as the
    room allows. */
export function spread(points: [number, number][], gap: number): [number, number][] {
  const at = points.map(([x, y]) => onFace(x, y));
  for (let turn = 0; turn < 240; turn++) {
    const push = at.map(() => [0, 0]);
    for (let a = 0; a < at.length; a++) {
      for (let b = a + 1; b < at.length; b++) {
        let dx = at[b][0] - at[a][0];
        let dy = at[b][1] - at[a][1];
        let d = Math.hypot(dx, dy);
        if (d >= gap) continue;
        if (d < 0.01) [dx, dy, d] = [0, 1, 1]; // two on one spot: apart north and south
        const f = ((gap - d) / d) * 0.25;
        push[a][0] -= dx * f;
        push[a][1] -= dy * f;
        push[b][0] += dx * f;
        push[b][1] += dy * f;
      }
      const lx = at[a][0] - LAKE[0];
      const ly = at[a][1] - LAKE[1];
      const ld = Math.hypot(lx, ly) || 1;
      if (ld < LAKE_R) {
        push[a][0] += (lx / ld) * (LAKE_R - ld) * 0.5;
        push[a][1] += (ly / ld) * (LAKE_R - ld) * 0.5;
      }
    }
    at.forEach((p, i) => (at[i] = onFace(p[0] + push[i][0], p[1] + push[i][1])));
  }
  return at;
}
