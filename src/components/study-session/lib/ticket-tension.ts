// A tear front pulled by the hand and a sprung upper lip. Each perforation
// couples the two masses until its loaded fibers finish breaking.
// Positions are in paper pixels, velocities in pixels/second, masses normalized.
export const relaxed = { lag: 0, lift: 0, strain: 0, damage: 0, anchor: 0, moving: false };

const handStiffness = 3600;
const fiberStiffness = 14500;
const lipStiffness = 2700;
const coupling = 0.4;

export function createTicketTension() {
  let front = 0;
  let velocity = 0;
  let lift = 0;
  let liftVelocity = 0;
  let anchor = 21;
  let damage = 0;
  let index = 0;
  let strength = 4.4;

  return (reach: number, width: number, seconds: number) => {
    const target = Math.max(0, Math.min(reach, width + 64));
    // Substep stiff springs when a browser frame is late.
    const elapsed = Math.min(seconds, 0.05);
    const steps = Math.max(1, Math.ceil(elapsed * 360));
    const dt = elapsed / steps;
    let extension = 0;
    let breaking = false;
    let frontForce = 0;
    let lipForce = 0;
    for (let i = 0; i < steps; i++) {
      const attached = anchor < width - 9;
      const stretch = front - anchor - lift * coupling;
      extension = attached ? Math.max(0, stretch) : 0;
      // Fibers fail over time. Under a slow pull a bundle keeps holding for
      // about 90 ms. A fast sweep can still catch up with the pointer.
      breaking = attached && extension >= strength;
      if (breaking) {
        const overload = Math.max(0, target - anchor - 30);
        damage += dt * (11 + overload * 1.6);
        if (damage >= 1) {
          index++;
          anchor += 14 + 2 * Math.sin(index * 4.1);
          strength = 4.4 + 0.55 * Math.sin(index * 2.3);
          damage = 0;
          extension = 0;
        }
      }

      const tension = fiberStiffness * extension;
      frontForce = handStiffness * (target - front) - tension;
      lipForce = coupling * tension - lipStiffness * lift;
      velocity += (frontForce - 95 * velocity) * dt;
      liftVelocity += (lipForce - 48 * liftVelocity) * dt;
      front += velocity * dt;
      lift += liftVelocity * dt;
    }

    const moving = breaking || Math.abs(velocity) + Math.abs(liftVelocity) > 0.6 ||
      Math.abs(frontForce) > 70 || Math.abs(lipForce) > 70;
    return {
      lag: Math.max(0, Math.min(42, target - front)),
      lift: Math.max(-2, Math.min(12, lift)),
      strain: Math.min(1, extension / strength),
      damage,
      anchor,
      moving,
    };
  };
}
