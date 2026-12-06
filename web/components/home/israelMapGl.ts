/* The coverage map's country in WebGL (ProjectsMap): a relief model of Israel cut from a slab of
   sky blue, lying on the page and seen from above and a little to the south-east, in the same soft
   studio light as the hero's solar panel (solarPanelGl.ts). The face carries the hills, ridges and
   the rift valley as light and shade; the coast is a clean curve and the eastern border is cut
   rough; a thin white rim runs round the top edge and a soft shadow falls on the page. Loaded only
   in the browser, after the page is up; ProjectsMap keeps its drawn relief as the fallback, and
   places its points where `project` says the model shows them. */

export type MapGl = { project: (points: [number, number][]) => { x: number; y: number }[]; dispose: () => void };

type Pt = { x: number; y: number; i: number };
export type MapInput = {
  W: number; // the drawing's size, in its own units (ProjectsMap's viewBox)
  H: number;
  outline: Pt[]; // the country's edge in those units, `i` the outline point that shapes it
  hole: Pt[]; // the Sea of Galilee
  smoothUpTo: number; // outline points 1..smoothUpTo run down the coast and the Egyptian border: cut clean
  lonLat: (x: number, y: number) => [number, number];
  onFrame: () => void; // the model moved: ProjectsMap places its points again
};

const rad = (deg: number) => (deg * Math.PI) / 180;
const UNIT = 150; // drawing units to a scene unit: the country is about four scene units long
const DEPTH = 0.24; // the slab's thickness
const BEVEL = 0.01;
const TOP = DEPTH + BEVEL;
const ELEVATION = 49; // how high the camera looks down from
const AZIMUTH = -11; // and how far east of south it stands: the eastern walls show, and north leans to the right
const FOV = 26;
const INTRO = 1.9; // seconds: the model settles into place as it comes into view

/* ---- The ground: a height for every place in the country ---- */

function hash(ix: number, iy: number) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function noise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
/** Ridged noise: sharp crests and soft valleys, like eroded hills. */
function ridged(x: number, y: number) {
  let sum = 0;
  let amp = 0.5;
  let f = 1;
  for (let o = 0; o < 6; o++) {
    const n = 1 - Math.abs(noise(x * f + o * 17.3, y * f - o * 9.1) * 2 - 1);
    sum += n * n * amp;
    amp *= 0.5;
    f *= 2.03;
  }
  return sum;
}

// The land's large shapes, in (lon, lat): mountain ridges raised, the rift valley sunk. Height in
// relative units, width in kilometres.
const RIDGES: { path: [number, number][]; h: number; w: number }[] = [
  { path: [[35.13, 32.62], [35.2, 32.45], [35.25, 32.2], [35.25, 31.95], [35.2, 31.75], [35.12, 31.55], [35.05, 31.4]], h: 1, w: 18 }, // Samaria and Judea
  { path: [[35.18, 33.05], [35.35, 33.0], [35.45, 32.95]], h: 0.95, w: 13 }, // Upper Galilee
  { path: [[35.2, 32.8], [35.42, 32.74]], h: 0.5, w: 11 }, // Lower Galilee
  { path: [[34.98, 32.8], [35.05, 32.68], [35.12, 32.6]], h: 0.6, w: 6 }, // the Carmel
  { path: [[35.33, 32.52], [35.45, 32.45]], h: 0.45, w: 5 }, // the Gilboa
  { path: [[35.72, 32.78], [35.77, 33.0], [35.8, 33.2]], h: 0.6, w: 12 }, // the Golan
  { path: [[35.78, 33.26], [35.83, 33.33]], h: 1.2, w: 6 }, // the Hermon
  { path: [[34.95, 31.05], [34.92, 30.8], [34.85, 30.55], [34.9, 30.3]], h: 0.8, w: 22 }, // the Negev highlands
  { path: [[34.93, 29.6], [34.98, 29.85], [35.02, 30.05]], h: 0.7, w: 8 }, // the Eilat mountains
  { path: [[35.6, 33.1], [35.58, 32.8], [35.56, 32.5], [35.55, 32.1], [35.5, 31.75], [35.45, 31.3], [35.35, 30.9], [35.2, 30.4], [35.05, 29.75]], h: -0.55, w: 7 }, // the rift
  { path: [[34.75, 30.62], [34.88, 30.57]], h: -0.3, w: 4 }, // Makhtesh Ramon
];
const KM = (lon: number, lat: number): [number, number] => [lon * 95, lat * 111];
const RIDGES_KM = RIDGES.map((r) => ({ ...r, path: r.path.map(([lon, lat]) => KM(lon, lat)) }));

function height(lon: number, lat: number) {
  const [px, py] = KM(lon, lat);
  let base = 0;
  for (const r of RIDGES_KM) {
    let best = Infinity;
    for (let k = 0; k < r.path.length - 1; k++) {
      const [ax, ay] = r.path[k];
      const [bx, by] = r.path[k + 1];
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(px - ax - t * dx, py - ay - t * dy));
    }
    base += r.h * Math.exp(-((best / r.w) ** 2));
  }
  // The coastal plain stays nearly smooth; the hills are rough.
  const rough = 0.1 + 0.45 * Math.min(1, Math.abs(base));
  return base + ridged(px / 11, py / 11) * rough;
}

/** The face's colour and its relief as a normal map, painted over the drawing's own area. Done in
    slices, giving the page room to breathe between them. */
async function paintFace(input: MapInput, scale: number) {
  const w = Math.round(input.W * scale);
  const h = Math.round(input.H * scale);
  const heights = new Float32Array(w * h);
  let last = performance.now();
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const [lon, lat] = input.lonLat(c / scale, r / scale);
      heights[r * w + c] = height(lon, lat);
    }
    if (performance.now() - last > 24) {
      await new Promise((go) => setTimeout(go, 0));
      last = performance.now();
    }
  }
  const color = document.createElement("canvas");
  const normal = document.createElement("canvas");
  color.width = normal.width = w;
  color.height = normal.height = h;
  const cImg = color.getContext("2d")!.createImageData(w, h);
  const nImg = normal.getContext("2d")!.createImageData(w, h);
  const kmPerPx = 111 / (UNIT * scale); // one pixel of the face, in kilometres (north to south)
  const steep = 46; // how strongly the relief shows
  // Turquoise on the coastal plain in the south-west, deeper sky blue toward the north-east
  const from = [64, 228, 250];
  const to = [22, 160, 234];
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      const k = r * w + c;
      const hx = heights[r * w + Math.min(w - 1, c + 1)] - heights[r * w + Math.max(0, c - 1)];
      const hy = heights[Math.min(h - 1, r + 1) * w + c] - heights[Math.max(0, r - 1) * w + c];
      // rows run south, columns east; the map's v runs north, so the slope northward is -hy
      let nx = (-hx / (2 * kmPerPx)) * steep;
      let ny = (hy / (2 * kmPerPx)) * steep;
      const len = Math.hypot(nx, ny, 1);
      nx /= len;
      ny /= len;
      const nz = 1 / len;
      nImg.data[k * 4] = (nx * 0.5 + 0.5) * 255;
      nImg.data[k * 4 + 1] = (ny * 0.5 + 0.5) * 255;
      nImg.data[k * 4 + 2] = (nz * 0.5 + 0.5) * 255;
      nImg.data[k * 4 + 3] = 255;
      const g = Math.max(0, Math.min(1, (c / w) * 0.6 + (1 - r / h) * 0.55 - 0.1));
      const lift = 1 + Math.max(-0.08, Math.min(0.08, heights[k] * 0.05));
      for (let ch = 0; ch < 3; ch++) cImg.data[k * 4 + ch] = Math.min(255, (from[ch] + (to[ch] - from[ch]) * g) * lift);
      cImg.data[k * 4 + 3] = 255;
    }
  }
  color.getContext("2d")!.putImageData(cImg, 0, 0);
  normal.getContext("2d")!.putImageData(nImg, 0, 0);
  return { color, normal };
}

/** The edge, cut rough along the land borders and clean along the coast, in scene units (east, north). */
function edge(points: Pt[], input: MapInput, rough: boolean) {
  const out: [number, number][] = [];
  const n = points.length;
  for (let k = 0; k < n; k++) {
    const p = points[k];
    const a = points[(k - 1 + n) % n];
    const b = points[(k + 1) % n];
    let dx = b.x - a.x;
    let dy = b.y - a.y;
    const l = Math.hypot(dx, dy) || 1;
    dx /= l;
    dy /= l;
    // fades in and out over the corners, so the clean and the rough parts meet smoothly
    const land = rough && (p.i === 0 || p.i > input.smoothUpTo) ? 1 : 0;
    const jag = land * ((noise(k * 0.35, 3.1) - 0.5) * 2.2 + (noise(k * 1.7, 8.4) - 0.5) * 1.1);
    out.push([(p.x - dy * jag - input.W / 2) / UNIT, (input.H / 2 - (p.y + dx * jag)) / UNIT]);
  }
  return out;
}

export async function createMapGl(host: HTMLElement, input: MapInput): Promise<MapGl> {
  const [THREE, { RoomEnvironment }] = await Promise.all([import("three"), import("three/examples/jsm/environments/RoomEnvironment.js")]);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const face = await paintFace(input, dpr > 1 ? 2.4 : 1.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "pmap-canvas";
  canvas.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  scene.environment = env;
  const trash: { dispose: () => void }[] = [env, pmrem, room];
  const keep = <T extends { dispose: () => void }>(thing: T) => {
    trash.push(thing);
    return thing;
  };

  // The slab: the outline with the lake cut out, raised DEPTH, its top edge softly rounded.
  const ring = edge(input.outline, input, true);
  const lake = edge(input.hole, input, false);
  const shape = new THREE.Shape(ring.map(([u, v]) => new THREE.Vector2(u, v)));
  shape.holes.push(new THREE.Path(lake.map(([u, v]) => new THREE.Vector2(u, v))));
  const geometry = keep(new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 2, curveSegments: 1 }));
  // The walls darken toward the page; the face takes its colour from its texture.
  const pos = geometry.getAttribute("position");
  const tint = new Float32Array(pos.count * 3);
  const sideStart = geometry.groups.find((g) => g.materialIndex === 1)?.start ?? pos.count;
  for (let k = 0; k < pos.count; k++) {
    const t = Math.max(0, Math.min(1, (pos.getZ(k) + BEVEL) / (DEPTH + 2 * BEVEL)));
    const side = k >= sideStart ? 1 : 0;
    const v = side ? 0.6 + 0.4 * t : 1;
    tint.set([v, v, v], k * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(tint, 3));

  const colorTex = keep(new THREE.CanvasTexture(face.color));
  colorTex.colorSpace = THREE.SRGBColorSpace;
  const normalTex = keep(new THREE.CanvasTexture(face.normal));
  const anis = renderer.capabilities.getMaxAnisotropy();
  for (const t of [colorTex, normalTex]) {
    // the face's own coordinates are the shape's: one scene unit is UNIT drawing units
    t.repeat.set(UNIT / input.W, UNIT / input.H);
    t.offset.set(0.5, 0.5);
    t.anisotropy = anis;
  }
  const top = keep(new THREE.MeshPhysicalMaterial({ map: colorTex, normalMap: normalTex, normalScale: new THREE.Vector2(1, 1), roughness: 0.62, envMapIntensity: 0.45, vertexColors: true }));
  const wall = keep(new THREE.MeshStandardMaterial({ color: 0x1b9be0, roughness: 0.4, envMapIntensity: 0.6, vertexColors: true }));
  const model = new THREE.Group();
  const slab = new THREE.Mesh(geometry, [top, wall]);
  slab.rotation.x = -Math.PI / 2; // lying on the page: north away from the viewer
  model.add(slab);

  // A thin white rim along the top edge, as on the reference model's cut
  const rimMat = keep(new THREE.LineBasicMaterial({ color: 0xffffff }));
  for (const loop of [ring, lake]) {
    const line = new THREE.LineLoop(keep(new THREE.BufferGeometry().setFromPoints(loop.map(([u, v]) => new THREE.Vector3(u, TOP + 0.0015, -v)))), rimMat);
    model.add(line);
  }

  // Its soft shadow on the page, thrown a little to the south-east (the light is in the north-west)
  const pad = 40;
  const sh = document.createElement("canvas");
  sh.width = input.W + pad * 2;
  sh.height = input.H + pad * 2;
  const sctx = sh.getContext("2d")!;
  sctx.filter = "blur(12px)";
  sctx.fillStyle = "#000";
  sctx.beginPath();
  ring.forEach(([u, v], k) => sctx[k ? "lineTo" : "moveTo"](u * UNIT + input.W / 2 + pad, input.H / 2 - v * UNIT + pad));
  sctx.fill();
  const shadowTex = keep(new THREE.CanvasTexture(sh));
  const shadow = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(sh.width / UNIT, sh.height / UNIT)),
    keep(new THREE.MeshBasicMaterial({ map: shadowTex, color: 0x1d5f99, transparent: true, opacity: 0.36, depthWrite: false })),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0.12, -BEVEL - 0.002, 0.15); // just under the slab's foot
  model.add(shadow);
  scene.add(model);

  scene.add(new THREE.AmbientLight(0xe3f2ff, 0.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(-4, 3.2, -3); // north-west, low enough for the hills to cast their shade
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xbfe3ff, 0.8);
  fill.position.set(-2, 2, 5); // from the viewer's side, for the coast's wall
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  const dir = new THREE.Vector3(-Math.sin(rad(AZIMUTH)) * Math.cos(rad(ELEVATION)), Math.sin(rad(ELEVATION)), Math.cos(rad(AZIMUTH)) * Math.cos(rad(ELEVATION)));
  const corners = ring.flatMap(([u, v]) => [new THREE.Vector3(u, 0, -v), new THREE.Vector3(u, TOP, -v)]);
  const v3 = new THREE.Vector3();
  let size = { w: 0, h: 0, bx: 0, by: 0 };

  /** Back far enough for the whole country with a margin, and centred in the view. */
  // The canvas runs past the map's box on every side, so the shadow is never cut off.
  const fit = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    const bx = Math.round(w * 0.35);
    const by = Math.round(h * 0.08);
    const cw = w + bx * 2;
    const chh = h + by * 2;
    size = { w, h, bx, by };
    renderer.setSize(cw, chh, false);
    Object.assign(canvas.style, { right: "auto", bottom: "auto", left: `${-bx}px`, top: `${-by}px`, width: `${cw}px`, height: `${chh}px` });
    camera.aspect = cw / chh;
    camera.clearViewOffset();
    let distance = 12;
    let box = { x0: 0, x1: 0, y0: 0, y1: 0 };
    for (let pass = 0; pass < 4; pass++) {
      camera.position.copy(dir).multiplyScalar(distance);
      camera.lookAt(0, DEPTH / 2, 0);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
      for (const c of corners) {
        v3.copy(c).project(camera);
        box.x0 = Math.min(box.x0, v3.x);
        box.x1 = Math.max(box.x1, v3.x);
        box.y0 = Math.min(box.y0, v3.y);
        box.y1 = Math.max(box.y1, v3.y);
      }
      // the country fills the map's own box, with a little room
      distance *= Math.max((box.x1 - box.x0) / ((2 * w) / cw) / 0.96, (box.y1 - box.y0) / ((2 * h) / chh) / 0.97);
    }
    // centre the country's picture in the view
    camera.setViewOffset(cw, chh, (((box.x0 + box.x1) / 2) * cw) / 2, (-((box.y0 + box.y1) / 2) * chh) / 2, cw, chh);
  };

  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let start = still ? -Infinity : 0;
  let frame = 0;
  const draw = (now: number) => {
    const t = start ? Math.min(1, (now - start) / 1000 / INTRO) : 0;
    const e = 1 - (1 - t) ** 3;
    // It settles from a little lower and turned, to rest
    model.rotation.set(rad((1 - e) * 7), rad((1 - e) * -9), 0);
    model.position.y = (1 - e) * -0.25;
    renderer.render(scene, camera);
    input.onFrame();
    if (t < 1 && start) frame = requestAnimationFrame(draw);
  };
  const play = () => {
    if (start) return;
    start = performance.now();
    frame = requestAnimationFrame(draw);
  };
  const io = new IntersectionObserver(([entry]) => entry.isIntersecting && play(), { threshold: 0.2 });
  if (!still) io.observe(host);

  const watcher = new ResizeObserver(() => {
    fit();
    draw(performance.now());
  });
  host.prepend(canvas); // under the points
  fit();
  watcher.observe(host);
  draw(performance.now());

  return {
    project(points) {
      return points.map(([x, y]) => {
        v3.set((x - input.W / 2) / UNIT, TOP, -(input.H / 2 - y) / UNIT);
        model.localToWorld(v3);
        v3.project(camera);
        return { x: ((v3.x + 1) / 2) * (size.w + 2 * size.bx) - size.bx, y: ((1 - v3.y) / 2) * (size.h + 2 * size.by) - size.by };
      });
    },
    dispose() {
      cancelAnimationFrame(frame);
      io.disconnect();
      watcher.disconnect();
      canvas.remove();
      trash.forEach((thing) => thing.dispose());
      renderer.dispose();
    },
  };
}
