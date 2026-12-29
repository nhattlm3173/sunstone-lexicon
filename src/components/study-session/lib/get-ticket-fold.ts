export type Point = { x: number; y: number };
export type TicketSheet = { width: number; height: number; grab: Point; seamAtBottom: boolean };

// Keep the same irregular outline as the tear grows and retracts.
function tornEdge(width: number, torn: number, nx: number, ny: number, stretch: number) {
  if (torn <= 0) return { edge: "none", fibers: "" };

  const points = ["0 0"];
  let seed = 37;
  function sample() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  let x = 0;
  let fibers = "";
  for (let tooth = 0; x < torn; tooth++) {
    x += 0.65 + sample() * 3.1;
    if (x >= torn) break;
    // Small fibers break along an uneven line between perforations.
    const depth = (tooth % 2 ? 0.45 : 1.95) + sample() * 2.25 + 0.65 * Math.sin(x * 0.37);
    const taper = Math.min(1, x / 5, (torn - x) / 4);
    const y = Math.max(0, depth) * taper;
    points.push(`${(100 * x / width).toFixed(3)}% ${y.toFixed(2)}px`);

    // A few strands still connect each tooth to its reflected position until they snap.
    const gap = stretch * ((torn - x) * nx - y * ny);
    if (torn < width && gap > 1 && gap < 4 + 2 * depth && tooth % 2 === 0) {
      const dx = gap * nx;
      const dy = gap * ny;
      fibers += `M${x} ${y}q${dx / 2} ${dy / 2 + 0.9} ${dx} ${dy}`;
    }
  }
  points.push(`${100 * torn / width}% 0`, "100% 0", "100% 100%", "0 100%");
  return { edge: `polygon(${points.join(",")})`, fibers };
}

function getTip(grab: Point, { x, y }: Point) {
  const grip = Math.min(1, Math.hypot(x, y) / 14);
  // A vertical pull still starts at one corner instead of lifting the entire edge at once.
  const tipY = Math.max(-Math.max(0, x) * 0.7, y + grab.y * grip);
  return { x: Math.max(Math.abs(tipY) * 0.25, x + grab.x * grip), y: tipY };
}

// Continue along the pull until the crease has passed the farthest corner.
export function getTicketRelease({ width, height, grab }: TicketSheet, movement: Point) {
  const tip = getTip(grab, movement);
  const direction = tip.x ? tip : { x: width, y: height };
  const length = Math.hypot(direction.x, direction.y) || 1;
  const nx = direction.x / length;
  const ny = direction.y / length;
  const travel = Math.max(length, 2 * (width * nx + height * Math.max(0, ny))) + 180;
  return { x: travel * nx - grab.x, y: travel * ny - grab.y };
}

export function getTicketFold({ width, height, grab, seamAtBottom }: TicketSheet, movement: Point) {
  const tip = getTip(grab, movement);
  const length = Math.hypot(tip.x, tip.y);
  const nx = length ? tip.x / length : 1;
  const ny = length ? tip.y / length : 0;

  // As each bridge between perforations lets go, the crease catches up
  // with the hand. The grasped corner stays pinned to the pointer.
  const seam = seamAtBottom ? height * ny : 0;
  const reach = (length / 2 - seam) / nx;
  const phase = (reach % 12) / 12;
  const resistance = Math.max(0, Math.min(1, reach / 16, (width - reach) / 12, length / 55));
  const lag = resistance * Math.min(phase * 3.5, (1 - phase) * 12);
  const distance = length / 2 - lag * nx;
  const torn = Math.min(width, Math.max(0, reach - lag));

  // Reflect across the moving crease, allowing a little stretch under tension.
  const stretch = distance ? length / distance : 2;
  const xx = 1 - stretch * nx * nx;
  const xy = -stretch * nx * ny;
  const yy = 1 - stretch * ny * ny;
  const angle = Math.atan2(ny, nx) * 180 / Math.PI;
  const lift = Math.min(1, distance / 110);
  // A negative vertical pull starts the CSS gradient at the bottom left.
  const crease = distance - Math.min(0, height * ny);
  return {
    ...tornEdge(width, torn, nx, seamAtBottom ? -ny : ny, stretch),
    reflection: length ? `matrix(${xx},${xy},${xy},${yy},${tip.x},${tip.y})` : "scale(0)",
    angle: `${90 + angle}deg`,
    lightAngle: `${90 + (seamAtBottom ? -angle : angle)}deg`,
    crease: length ? `${crease}px` : "-1px",
    shadow: `drop-shadow(${nx * lift * 5}px ${ny * lift * 5}px ${lift * 5}px #613d3252)`,
  };
}
