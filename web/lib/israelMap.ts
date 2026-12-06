/* The country's shape for the site's maps (ProjectsMap, on the home page and the knowledge centre), as (lon, lat) points.
   Each map projects them with its own scale and margins and draws them with `smooth`. */

/** The country's outline, clockwise from the north-west corner: the coast down to the Gaza border,
    the Egyptian border to Eilat, up the Arava, the Dead Sea and the Jordan, round the Golan and back
    along the northern border. */
export const OUTLINE: [number, number][] = [
  [35.1, 33.09], [35.09, 33.0], [35.07, 32.92], [35.08, 32.86], [35.02, 32.82], [34.96, 32.83], [34.95, 32.72],
  [34.92, 32.62], [34.89, 32.5], [34.86, 32.33], [34.8, 32.17], [34.76, 32.06], [34.72, 31.97], [34.66, 31.85],
  [34.6, 31.75], [34.55, 31.67], [34.49, 31.59], [34.4, 31.47], [34.33, 31.35], [34.27, 31.22], [34.33, 31.05],
  [34.39, 30.88], [34.47, 30.65], [34.55, 30.4], [34.64, 30.18], [34.74, 29.95], [34.82, 29.72], [34.9, 29.49],
  [34.96, 29.55], [35.02, 29.75], [35.07, 30.0], [35.15, 30.3], [35.18, 30.55], [35.3, 30.8], [35.4, 30.95],
  [35.42, 31.1], [35.45, 31.25], [35.48, 31.5], [35.52, 31.76], [35.55, 32.0], [35.56, 32.2], [35.57, 32.4],
  [35.58, 32.55], [35.62, 32.68], [35.78, 32.74], [35.9, 32.85], [35.87, 32.98], [35.84, 33.12], [35.82, 33.28],
  [35.74, 33.33], [35.63, 33.25], [35.58, 33.28], [35.54, 33.24], [35.52, 33.1], [35.42, 33.09], [35.3, 33.1],
];

/** A closed, softly rounded path through the given points, projected with x and y. */
export function smooth(points: [number, number][], x: (lon: number) => number, y: (lat: number) => number) {
  const p = points.map(([lon, lat]) => [x(lon), y(lat)]);
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (n: number) => n.toFixed(1);
  const start = mid(p[p.length - 1], p[0]);
  let d = `M${f(start[0])} ${f(start[1])}`;
  p.forEach((pt, i) => {
    const m = mid(pt, p[(i + 1) % p.length]);
    d += `Q${f(pt[0])} ${f(pt[1])} ${f(m[0])} ${f(m[1])}`;
  });
  return d + "Z";
}

/** The Sea of Galilee, as (lon, lat) points clockwise from its northern shore: a hole in the
    country, as on a relief model. */
export const KINNERET: [number, number][] = [
  [35.575, 32.885], [35.62, 32.87], [35.645, 32.83], [35.64, 32.77], [35.615, 32.72], [35.585, 32.705],
  [35.565, 32.73], [35.545, 32.79], [35.52, 32.83], [35.535, 32.87],
];

/** The same rounded path as `smooth`, as points `per` to a segment, each with the index of the
    outline point that shapes it (for the 3D map, which needs points rather than a path). */
export function sampled(points: [number, number][], x: (lon: number) => number, y: (lat: number) => number, per = 12) {
  const p = points.map(([lon, lat]) => [x(lon), y(lat)]);
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const out: { x: number; y: number; i: number }[] = [];
  p.forEach((pt, i) => {
    const a = mid(p[(i - 1 + p.length) % p.length], pt);
    const b = mid(pt, p[(i + 1) % p.length]);
    for (let s = 0; s < per; s++) {
      const t = s / per;
      const u = 1 - t;
      out.push({ x: u * u * a[0] + 2 * u * t * pt[0] + t * t * b[0], y: u * u * a[1] + 2 * u * t * pt[1] + t * t * b[1], i });
    }
  });
  return out;
}
