import { relaxed } from './ticket-tension';

export type Point = { x: number; y: number };
export type TicketSheet = {
  width: number;
  height: number;
  grab: Point;
  seamAtBottom: boolean;
};

// Keep the same irregular outline as the tear grows and retracts.
function tornEdge(width: number, torn: number, lift: number, normal: Point) {
  const teeth: Point[] = [{ x: 0, y: 0 }];
  if (!torn) return { teeth, lip: [{ x: 0, y: 0, z: 0 }], edge: 'none' };
  let seed = 37;
  function sample() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  let x = 0;
  for (let tooth = 0; x < torn; tooth++) {
    x += 0.65 + sample() * 3.1;
    if (x >= torn) break;
    // Small fibers break along an uneven line between perforations.
    const depth =
      (tooth % 2 ? 0.45 : 1.95) + sample() * 2.25 + 0.65 * Math.sin(x * 0.37);
    const taper = Math.min(1, x / 5, (torn - x) / 4);
    // Keep even the deepest tooth on the lifted side of a steep crease.
    const room = normal.y > 0 ? ((torn - x) * normal.x) / normal.y : Infinity;
    teeth.push({ x, y: Math.min(room, Math.max(0, depth) * taper) });
  }
  teeth.push({ x: torn, y: 0 });
  // The attached lip flexes only near the break. Project its raised edge
  // about a point just above the perforation, keeping both ends anchored.
  const lip = teeth.map(({ x, y }) => {
    const delta = torn - x;
    const z = lift * Math.exp(-delta / 21) * Math.min(1, delta / 3, x / 8);
    const perspective = 1 / (1 - z / 220);
    return { x: torn - delta * perspective, y: (y + 48) * perspective - 48, z };
  });
  const points = lip.map(
    (p) => `${((100 * p.x) / width).toFixed(3)}% ${p.y.toFixed(2)}px`,
  );
  const edge = `polygon(${points.join(',')},100% 0,100% 100%,0 100%)`;
  return { teeth, lip, edge };
}

function getTip(grab: Point, { x, y }: Point) {
  const grip = Math.min(1, Math.hypot(x, y) / 14);
  // A vertical pull still starts at one corner instead of lifting the entire edge at once.
  const tipY = Math.max(-Math.max(0, x) * 0.7, y + grab.y * grip);
  return { x: Math.max(Math.abs(tipY) * 0.25, x + grab.x * grip), y: tipY };
}

// Continue along the pull until the crease has passed the farthest corner.
export function getTicketRelease(
  { width, height, grab }: TicketSheet,
  movement: Point,
) {
  const tip = getTip(grab, movement);
  const direction = tip.x ? tip : { x: width, y: height };
  const length = Math.hypot(direction.x, direction.y) || 1;
  const nx = direction.x / length;
  const ny = direction.y / length;
  const travel =
    Math.max(length, 2 * (width * nx + height * Math.max(0, ny))) + 180;
  return { x: travel * nx - grab.x, y: travel * ny - grab.y };
}

export function getTicketPull(
  { height, grab, seamAtBottom }: TicketSheet,
  movement: Point,
) {
  const tip = getTip(grab, movement);
  const length = Math.hypot(tip.x, tip.y);
  const nx = length ? tip.x / length : 1;
  const ny = length ? tip.y / length : 0;

  const seam = seamAtBottom ? height * ny : 0;
  const reach = (length / 2 - seam) / nx;
  return { nx, ny, length, seam, reach };
}

export function getTicketFold(
  { width, height, seamAtBottom }: TicketSheet,
  pull: ReturnType<typeof getTicketPull>,
  spring = relaxed,
) {
  const { nx, ny, seam, reach } = pull;
  // Some extension stretches the flap, while the rest holds the corner
  // back against the pointer until the currently loaded bond lets go.
  const lag = Math.min(
    spring.lag,
    (pull.length * 0.18) / nx,
    Math.max(0, reach),
  );
  const distance = pull.length / 2 - lag * nx;
  const length = pull.length - lag * nx * 1.35;
  const torn = Math.min(width, Math.max(0, reach - lag));
  const tip = { x: nx * length, y: ny * length };
  const angle = (Math.atan2(ny, nx) * 180) / Math.PI;
  const lift = Math.min(1, distance / 110);
  // A negative vertical pull starts the CSS gradient at the bottom left.
  const crease = distance - Math.min(0, height * ny);
  // The mesh uses the physical top edge as its origin for all four corners.
  const normal = { x: nx, y: seamAtBottom ? -ny : ny };
  return {
    ...tornEdge(width, torn, spring.lift, normal),
    strain: spring.strain,
    anchor: spring.anchor,
    width,
    height,
    torn,
    lift,
    length,
    distance,
    normal,
    offset: distance - seam,
    tip: { x: tip.x, y: seamAtBottom ? height - tip.y : tip.y },
    angle: `${90 + angle}deg`,
    crease: length ? `${crease}px` : '-1px',
  };
}

export type TicketFold = ReturnType<typeof getTicketFold>;
