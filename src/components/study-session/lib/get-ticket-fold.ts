export type Point = { x: number; y: number };
export type TicketSheet = { width: number; height: number; grab: Point; seamAtBottom: boolean };

// Keep the same irregular outline as the tear grows and retracts.
function tornEdge(width: number, torn: number) {
  if (torn <= 0) return "none";

  const points = ["0 0"];
  let seed = 37;
  function sample() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  let x = 0;
  for (let tooth = 0; x < torn; tooth++) {
    x += 1.1 + sample() * 3.7;
    if (x >= torn) break;
    const depth = (tooth % 2 ? 0.6 : 2.1) + sample() * 2.2;
    const taper = Math.min(1, x / 5, (torn - x) / 5);
    points.push(`${(100 * x / width).toFixed(3)}% ${(depth * taper).toFixed(2)}px`);
  }
  points.push(`${100 * torn / width}% 0`, "100% 0", "100% 100%", "0 100%");
  return `polygon(${points.join(",")})`;
}

export function getTicketFold({ width, height, grab, seamAtBottom }: TicketSheet, { x, y }: Point) {
  const grip = Math.min(1, Math.hypot(x, y) / 14);
  // A vertical pull still starts at one corner instead of lifting the entire edge at once.
  const tipY = Math.max(0, y + grab.y * grip);
  const tip = { x: Math.max(tipY * 0.25, x + grab.x * grip), y: tipY };
  const length = Math.hypot(tip.x, tip.y);
  const distance = length / 2;
  const nx = length ? tip.x / length : 1;
  const ny = length ? tip.y / length : 0;

  // Intersect the perpendicular bisector of the pull with the perforation.
  const reach = distance - (seamAtBottom ? height * ny : 0);
  const torn = Math.min(width, Math.max(0, reach / nx));

  // Reflect the complete paper surface, including the rounded corners and notch.
  const diagonal = 1 - 2 * nx * nx;
  const skew = -2 * nx * ny;
  const angle = Math.atan2(ny, nx) * 180 / Math.PI;
  const lift = Math.min(1, distance / 80);
  // Keep a fully revealed card open when its container grows after rotation.
  const cleared = length > 0 && distance >= width * nx + height * ny;
  return {
    edge: tornEdge(width, torn),
    reflection: !length || cleared ? "scale(0)" : `matrix(${diagonal},${skew},${skew},${-diagonal},${tip.x},${tip.y})`,
    angle: `${90 + angle}deg`,
    lightAngle: `${90 + (seamAtBottom ? -angle : angle)}deg`,
    crease: cleared ? "150%" : `${distance}px`,
    shadow: `drop-shadow(${nx * lift * 4}px ${ny * lift * 4}px ${lift * 4}px #68453152)`,
  };
}
