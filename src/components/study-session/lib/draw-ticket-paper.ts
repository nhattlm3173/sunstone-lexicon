import type { Point, TicketFold } from './get-ticket-fold';

type Vertex = Point & { z: number };
type Local = { u: number; v: number };
const halfPi = Math.PI / 2;
const notch = 9.6;

function readTicketPalette(root: HTMLElement) {
  const styles = getComputedStyle(root);
  const color = (name: string) => styles.getPropertyValue(name).trim();
  const channels = (name: string) => {
    const value = Number.parseInt(color(name).slice(1), 16);
    return [value >> 16, (value >> 8) & 255, value & 255] as const;
  };
  return {
    surface: color('--ticket-surface'),
    fiber: channels('--ticket-fiber').join(' '),
    fold: channels('--ticket-fold').join(' '),
    highlight: channels('--ticket-highlight').join(' '),
    shadow: channels('--ticket-shadow').join(' '),
    core: color('--ticket-core'),
    light: channels('--ticket-surface'),
    dark: channels('--ticket-mesh-dark'),
  };
}

type TicketPalette = ReturnType<typeof readTicketPalette>;
const palettes = new WeakMap<
  HTMLCanvasElement,
  { dark: boolean; colors: TicketPalette }
>();

function getTicketPalette(canvas: HTMLCanvasElement) {
  const root = document.documentElement;
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const cached = palettes.get(canvas);
  if (cached?.dark === dark) return cached.colors;

  // Resolve CSS tokens once per color scheme, outside the mesh rendering loop.
  const colors = readTicketPalette(root);
  palettes.set(canvas, { dark, colors });
  return colors;
}

// u runs from the crease toward the free edge. v runs along the crease.
// Roll the first part of the flap around a cylinder, then let the sheet bow.
// Perspective is centered on the grasp so the corner stays under the pointer.
function paperSurface(fold: TicketFold) {
  const { normal: n, offset, length, tip, lift } = fold;
  const span = fold.distance;
  const radius = Math.min(20, span * 0.34);
  const arc = radius * halfPi;
  const scale = (length - span) / (span - arc + radius);
  const local = ({ x, y }: Point) => ({
    u: offset - x * n.x - y * n.y,
    v: y * n.x - x * n.y,
  });

  function vertex(u: number, v: number): Vertex {
    const angle = Math.min(halfPi, u / radius);
    const t = u / span;
    const y = (offset - u) * n.y + v * n.x;
    const nearEdge = Math.exp(-Math.abs(y) / 18);
    const curl = nearEdge * Math.min(1, u / 22);
    const pinch = fold.strain * nearEdge * Math.exp(-u / 24);
    const bow = t < 1 ? Math.sin(Math.PI * t) : -Math.tanh(Math.PI * (t - 1));
    const rise = radius * Math.sin(angle);
    const z =
      (rise + lift * (bow * 31 + 18 * Math.tanh(t) + curl * 12)) *
      (1 - pinch * 0.46);
    const along =
      (radius * (1 - Math.cos(angle)) + Math.max(0, u - arc)) * scale;
    const q =
      offset +
      along +
      lift * bow * (curl * 3 + 4 * Math.sin(v / 65)) -
      0.38 * u * pinch;
    const perspective = 1 / (1 - z / 920);
    return {
      x: tip.x + (q * n.x - v * n.y - tip.x) * perspective,
      y: tip.y + (q * n.y + v * n.x - tip.y) * perspective,
      z,
    };
  }

  return { local, vertex, arc };
}

// Trace the physical paper boundary, including the ticket notches and rounded base.
function boundary({ width, height, teeth }: TicketFold) {
  const edge: Point[] = [];
  const radius = 23;
  function arc(x: number, y: number, r: number, start: number, end: number) {
    for (let i = 0; i <= 10; i++) {
      const a = start + ((end - start) * i) / 10;
      edge.push({ x: x + r * Math.cos(a), y: y + r * Math.sin(a) });
    }
  }
  arc(0, 0, notch, halfPi, 0);
  for (const p of teeth) if (p.x > notch && p.x < width - notch) edge.push(p);
  arc(width, 0, notch, Math.PI, halfPi);
  arc(width - radius, height - radius, radius, 0, halfPi);
  arc(radius, height - radius, radius, halfPi, Math.PI);
  return edge;
}

// Clip in material coordinates before projection. Sample long sides as they
// pass through the roll so a lifted edge can curve outside the card.
function liftedPolygon(points: Local[]) {
  const lifted: Local[] = [];
  let a = points[points.length - 1];
  for (const b of points) {
    if (a.u > 0 !== b.u > 0) {
      lifted.push({ u: 0, v: a.v + ((b.v - a.v) * a.u) / (a.u - b.u) });
    }
    if (b.u > 0) lifted.push(b);
    a = b;
  }
  return lifted;
}

function outline(points: Local[], vertex: (u: number, v: number) => Vertex) {
  const path = new Path2D();
  let a = points[points.length - 1];
  for (const b of points) {
    const steps = Math.max(1, Math.ceil(Math.hypot(b.u - a.u, b.v - a.v) / 3));
    for (let i = 1; i <= steps; i++) {
      const p = vertex(
        a.u + ((b.u - a.u) * i) / steps,
        a.v + ((b.v - a.v) * i) / steps,
      );
      path.lineTo(p.x, p.y);
    }
    a = b;
  }
  path.closePath();
  return path;
}

// Shade the mesh from its surface normals. The bend needs more rows than
// the broad, nearly flat part of the paper.
function paperColor(a: Vertex, b: Vertex, c: Vertex, palette: TicketPalette) {
  const ux = b.x - a.x,
    uy = b.y - a.y,
    uz = b.z - a.z;
  const vx = c.x - a.x,
    vy = c.y - a.y,
    vz = c.z - a.z;
  const x = uy * vz - uz * vy;
  const y = uz * vx - ux * vz;
  const z = ux * vy - uy * vx;
  const light = (0.38 * x - 0.32 * y + 0.87 * z) / (Math.hypot(x, y, z) || 1);
  const highlight = 14 * Math.exp(-Math.pow((a.z - 22) / 7, 2));
  const shade =
    73 * (1 - Math.max(0, light)) + 15 * Math.exp(-a.z / 6) - highlight;
  const shadeWeight = Math.min(1, Math.max(0, shade / 85));
  const channels = palette.light.map((channel, index) =>
    Math.round(channel + (palette.dark[index] - channel) * shadeWeight),
  );
  return `rgb(${channels.join(' ')})`;
}

function shadeMesh(
  ctx: CanvasRenderingContext2D,
  points: Local[],
  surface: ReturnType<typeof paperSurface>,
  palette: TicketPalette,
) {
  const { vertex, arc } = surface;
  const min = Math.min(...points.map((p) => p.v)) - 1;
  const max = Math.max(...points.map((p) => p.v)) + 1;
  const depths = points.map((p) => p.u);
  const start = Math.max(0, Math.min(...depths) - 1);
  const limit = Math.max(...depths) + 1;
  const columns = Math.max(4, Math.ceil((max - min) / 28));
  const row = (u: number) =>
    Array.from({ length: columns + 1 }, (_, j) =>
      vertex(u, min + ((max - min) * j) / columns),
    );
  let prev = row(start);
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  for (let u = start; u < limit;) {
    u += u < arc ? arc / 28 : Math.max(1.25, u / 42);
    const next = row(u);
    const gradient = ctx.createLinearGradient(
      prev[0].x,
      prev[0].y,
      prev[columns].x,
      prev[columns].y,
    );
    ctx.beginPath();
    for (let j = 0; j <= columns; j++) {
      const k = Math.min(j, columns - 1);
      gradient.addColorStop(
        j / columns,
        paperColor(prev[k], next[k], prev[k + 1], palette),
      );
      ctx.lineTo(prev[j].x, prev[j].y);
    }
    for (let j = columns; j >= 0; j--) ctx.lineTo(next[j].x, next[j].y);
    ctx.closePath();
    ctx.fillStyle = ctx.strokeStyle = gradient;
    ctx.fill();
    ctx.stroke();
    prev = next;
  }
}

function drawGrain(
  ctx: CanvasRenderingContext2D,
  fold: TicketFold,
  { local, vertex }: ReturnType<typeof paperSurface>,
  palette: TicketPalette,
) {
  // Anchor the grain to the material so it travels with the bent sheet.
  ctx.beginPath();
  ctx.fillStyle = `rgb(${palette.fiber} / 0.125)`;
  for (let y = 5; y < fold.height; y += 13) {
    for (let x = 3; x < fold.width; x += 11) {
      const { u, v } = local({ x: x + 2 * Math.sin(y + x), y });
      if (u <= 0) continue;
      const p = vertex(u, v);
      ctx.rect(p.x, p.y, 0.9, 0.7);
    }
  }
  ctx.fill();
}

function shadeLip(
  ctx: CanvasRenderingContext2D,
  fold: TicketFold,
  palette: TicketPalette,
) {
  if (fold.torn < notch || fold.torn >= fold.width) return;
  // Fade the shading into the stationary paper above the cut.
  for (let i = fold.lip.length - 1; i > 0; i--) {
    const a = fold.lip[i - 1];
    const b = fold.lip[i];
    if (a.x < notch || fold.torn - a.x > 38) break;
    if (b.x > fold.width - notch) continue;
    const height = Math.max(0, (a.z + b.z) / 2);
    if (height < 0.1) continue;
    const light = ctx.createLinearGradient(0, -11, 0, 5);
    light.addColorStop(0, `rgb(${palette.fold} / 0)`);
    light.addColorStop(0.58, `rgb(${palette.fold} / ${height * 0.038})`);
    light.addColorStop(1, `rgb(${palette.highlight} / ${height * 0.075})`);
    ctx.beginPath();
    ctx.moveTo(a.x, -11);
    ctx.lineTo(b.x, -11);
    ctx.lineTo(b.x, b.y);
    ctx.lineTo(a.x, a.y);
    ctx.fillStyle = light;
    ctx.fill();
  }
}

function drawStrands(
  ctx: CanvasRenderingContext2D,
  fold: TicketFold,
  { local, vertex }: ReturnType<typeof paperSurface>,
  palette: TicketPalette,
) {
  // Only the broken edge exposes the pale paper core. The crease is continuous.
  ctx.beginPath();
  for (const p of fold.teeth) {
    if (p.x < notch || p.x > fold.width - notch) continue;
    const { u, v } = local(p);
    if (u <= 0) continue;
    const end = vertex(u, v);
    ctx.lineTo(end.x, end.y);
  }
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = palette.core;
  ctx.stroke();
  if (fold.torn >= fold.width) return;
  ctx.beginPath();
  for (let i = fold.teeth.length - 2; i > 0; i--) {
    const p = fold.teeth[i];
    if (fold.torn - p.x > 32) break;
    if (p.x < notch || p.x > fold.width - notch) continue;
    const { u, v } = local(p);
    if (u <= 0) continue;
    const end = vertex(u, v);
    const start = fold.lip[i];
    const gap = Math.hypot(end.x - start.x, end.y - start.y, end.z - start.z);
    const bridge = Math.abs(p.x - fold.anchor) < 3;
    const connected = bridge
      ? fold.strain > 0
      : p.x > fold.anchor && gap <= 4 + 3.5 * p.y;
    if (!connected) continue;
    ctx.moveTo(start.x, start.y);
    const slack = 1.8 * (1 - fold.strain);
    ctx.quadraticCurveTo(
      (start.x + end.x) / 2,
      (start.y + end.y) / 2 + slack,
      end.x,
      end.y,
    );
  }
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = palette.surface;
  ctx.stroke();
}

export function drawTicketPaper(canvas: HTMLCanvasElement, fold: TicketFold) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const surface = paperSurface(fold);
  const points = liftedPolygon(boundary(fold).map(surface.local));
  if (points.length < 3) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    return;
  }

  // Reuse the backing store between frames. The projected sheet can travel
  // far outside the ticket, so keep the canvas centered on the moving paper.
  const corners = points.map((p) => surface.vertex(p.u, p.v));
  const xs = corners.map((p) => p.x);
  const ys = corners.map((p) => p.y);
  const left = Math.floor(Math.min(...xs)) - 42;
  const top = Math.floor(Math.min(...ys)) - 32;
  // Grow by tiles instead of reallocating for each pixel of pointer movement.
  const width = Math.ceil((Math.max(...xs) - left + 32) / 96) * 96;
  const height = Math.ceil((Math.max(...ys) - top + 32) / 96) * 96;
  const density = Math.min(2, window.devicePixelRatio);
  if (canvas.width < width * density) {
    canvas.width = Math.ceil(width * density);
    canvas.style.width = `${width}px`;
  }
  if (canvas.height < height * density) {
    canvas.height = Math.ceil(height * density);
    canvas.style.height = `${height}px`;
  }
  canvas.style.transform = `translate(${left}px,${top}px)`;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.setTransform(density, 0, 0, density, -left * density, -top * density);
  const palette = getTicketPalette(canvas);
  shadeLip(ctx, fold, palette);
  const path = outline(points, surface.vertex);
  // Cast the shadow from the paper silhouette alone, never from the
  // translucent strands, lip shading or the changing canvas bounds.
  ctx.save();
  ctx.shadowColor = `rgb(${palette.shadow} / 0.27)`;
  ctx.shadowBlur = density * fold.lift * 10;
  ctx.shadowOffsetX = density * fold.lift * fold.normal.x * 4;
  ctx.shadowOffsetY = density * fold.lift * (fold.normal.y * 4 + 3);
  ctx.fillStyle = palette.surface;
  ctx.fill(path);
  ctx.restore();
  ctx.save();
  ctx.clip(path);
  shadeMesh(ctx, points, surface, palette);
  drawGrain(ctx, fold, surface, palette);
  ctx.restore();
  drawStrands(ctx, fold, surface, palette);
  ctx.restore();
}
