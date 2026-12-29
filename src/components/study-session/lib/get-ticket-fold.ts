export type Point = { x: number; y: number };
export type TicketSheet = { width: number; height: number; grab: Point; seamAtBottom: boolean };

const emptyClip = "polygon(0 0, 0 0, 0 0)";
const paperFibers = [
  { width: 3.2, depth: 0.35 },
  { width: 2.6, depth: 3.05 },
  { width: 4.3, depth: 0.15 },
  { width: 2.4, depth: 1.35 },
  { width: 3.7, depth: 0.45 },
  { width: 2.1, depth: 4.1 },
  { width: 4.1, depth: 0.25 },
  { width: 3.5, depth: 1.85 },
];

function clipPath(points: Point[], width?: number) {
  if (points.length < 3) return emptyClip;
  const vertices = points.map(({ x, y }) => {
    const horizontal = width ? `${(100 * x / width).toFixed(4)}%` : `${x.toFixed(2)}px`;
    return `${horizontal} ${y.toFixed(2)}px`;
  });
  return `polygon(${vertices.join(", ")})`;
}

function getTornEdge(start: Point, end: Point, normal: Point, pull: number) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const span = Math.hypot(dx, dy);
  const edge = [start];
  let offset = 0;

  for (let index = 0; offset < span; index += 1) {
    const fiber = paperFibers[index % paperFibers.length];
    offset += fiber.width;
    if (offset >= span) break;

    // Taper the fibers into the sheet edges and grow them as the corner lifts.
    const depth = fiber.depth * Math.min(1, offset / 6, (span - offset) / 6, pull / 24);
    const fraction = offset / span;
    edge.push({ x: start.x + dx * fraction - normal.x * depth, y: start.y + dy * fraction - normal.y * depth });
  }

  edge.push(end);
  return edge;
}

export function getTicketFold({ width, height, grab, seamAtBottom }: TicketSheet, { x, y }: Point) {
  const grip = Math.min(1, Math.hypot(x, y) / 14);
  const tip = { x: Math.max(0, x + grab.x * grip), y: Math.max(0, y + grab.y * grip) };
  const length = Math.hypot(tip.x, tip.y);
  if (length < 0.25) return { cover: "none", fold: emptyClip, seam: emptyClip, tornPercent: 0 };

  // The fold is the perpendicular bisector between the original corner and its new tip.
  const normal = { x: tip.x / length, y: tip.y / length };
  const signedDistance = (point: Point) => point.x * normal.x + point.y * normal.y - length / 2;
  const reflect = (point: Point) => {
    const distance = signedDistance(point);
    return { x: point.x - 2 * distance * normal.x, y: point.y - 2 * distance * normal.y };
  };

  // Only the part of the perforation reached by the fold can tear.
  const seamY = seamAtBottom ? height : 0;
  const leftDistance = signedDistance({ x: 0, y: seamY });
  const rightDistance = signedDistance({ x: width, y: seamY });
  const detachedWidth = leftDistance >= 0 ? 0 : rightDistance <= 0 ? width : -leftDistance / normal.x;
  const pulledWidth = Math.max(0, x) + 0.75 * width * Math.max(0, y) / Math.max(1, height);
  const tearWidth = Math.min(detachedWidth, pulledWidth);
  const seamEdge = getTornEdge({ x: 0, y: 0 }, { x: tearWidth, y: 0 }, { x: 0, y: -1 }, length).map((point) => {
    const taper = Math.min(1, point.x / 5, (tearWidth - point.x) / 5);
    const depth = point.y * 1.4 + 2.4 * taper;
    const room = seamAtBottom || normal.y === 0
      ? height
      : -signedDistance({ x: point.x, y: seamY }) / normal.y;
    return { x: point.x, y: Math.min(depth, Math.max(0, room) * 0.95) };
  });
  // Reflect the same teeth into the liftable sheet so they fit the stationary paper.
  const reflectedEdge = seamEdge.slice(1).filter((point) => point.x < width).map((point) => reflect({
    x: point.x,
    y: seamAtBottom ? height - point.y : point.y,
  }));
  const seam = clipPath([{ x: 0, y: 0 }, { x: tearWidth, y: 0 }, ...seamEdge.reverse()], width);

  const corners = [{ x: 0, y: 0 }, { x: width, y: 0 }, { x: width, y: height }, { x: 0, y: height }];
  const distances = corners.map(signedDistance);
  const flat: Point[] = [];
  const folded: Point[] = [];
  const creases: Point[] = [];
  let foldEdgeIndex = 0;

  corners.forEach((point, index) => {
    const distance = distances[index];
    if (distance >= 0) flat.push(point);
    else folded.push(reflect(point));
    if (tearWidth > 0 && index === (seamAtBottom ? 2 : 0)) {
      folded.push(...(seamAtBottom ? reflectedEdge.reverse() : reflectedEdge));
    }

    const nextIndex = (index + 1) % corners.length;
    const nextDistance = distances[nextIndex];
    if ((distance >= 0) === (nextDistance >= 0)) return;

    const next = corners[nextIndex];
    const fraction = distance / (distance - nextDistance);
    if (distance < 0) foldEdgeIndex = folded.length;
    creases.push({ x: point.x + (next.x - point.x) * fraction, y: point.y + (next.y - point.y) * fraction });
  });

  if (creases.length === 2) {
    // Both paper faces share the same torn edge, in opposite winding order.
    const edge = getTornEdge(creases[0], creases[1], normal, length);
    folded.splice(foldEdgeIndex, 0, ...edge);
    flat.push(...edge.reverse());
  }

  return { cover: clipPath(flat), fold: clipPath(folded), seam, tornPercent: 100 * tearWidth / Math.max(1, width) };
}
