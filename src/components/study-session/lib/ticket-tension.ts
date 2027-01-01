// A tear front pulled by the hand and a sprung upper lip. Each perforation
// couples the two masses until its fibers reach their breaking extension.
// Positions are in paper pixels, velocities in pixels/second, masses normalized.
export const relaxed = { lag: 0, lift: 0, strain: 0, anchor: 0, moving: false };

const handStiffness = 5400;
const fiberStiffness = 14500;
const lipStiffness = 3100;
const coupling = 0.4;

export function createTicketTension() {
  let front = 0;
  let velocity = 0;
  let lift = 0;
  let liftVelocity = 0;
  let anchor = 11;
  let index = 0;
  let strength = 3.8;

  return (reach: number, width: number, seconds: number) => {
    const target = Math.max(0, Math.min(reach, width + 40));
    // Substep stiff springs when a browser frame is late.
    const elapsed = Math.min(seconds, 0.05);
    const steps = Math.max(1, Math.ceil(elapsed * 360));
    const dt = elapsed / steps;
    let extension = 0;
    let frontForce = 0;
    let lipForce = 0;
    for (let i = 0; i < steps; i++) {
      extension = Math.max(0, front - anchor - lift * coupling);
      // A fast stroke can break several bonds before the next display frame.
      // Broken bonds stay broken for the duration of this gesture.
      while (anchor < width - 9 && extension >= strength) {
        index++;
        anchor += 14 + 3 * Math.sin(index * 4.1);
        strength = 4 + 0.85 * Math.sin(index * 2.3);
        extension = Math.max(0, front - anchor - lift * coupling);
      }
      if (anchor >= width - 9) extension = 0;

      const tension = fiberStiffness * extension;
      frontForce = handStiffness * (target - front) - tension;
      lipForce = coupling * tension - lipStiffness * lift;
      velocity += (frontForce - 95 * velocity) * dt;
      liftVelocity += (lipForce - 48 * liftVelocity) * dt;
      front += velocity * dt;
      lift += liftVelocity * dt;
    }

    const moving =
      Math.abs(velocity) + Math.abs(liftVelocity) > 0.6 ||
      Math.abs(frontForce) > 70 ||
      Math.abs(lipForce) > 70;
    return {
      lag: Math.max(0, Math.min(24, target - front)),
      lift: Math.max(-2, Math.min(12, lift)),
      strain: Math.min(1, extension / strength),
      anchor,
      moving,
    };
  };
}
