// Positions are fractions of the available travel, velocities are per second.
export function createSheet(row: number, column: number) {
  return {
    row,
    column,
    drift: 0,
    slideSpeed: 0,
    lift: 0,
    liftSpeed: 0,
    edge: (row + column) % 2 ? -1 : 1,
  };
}

type Sheet = ReturnType<typeof createSheet>;

export function stepCabinet(
  sheets: Sheet[],
  scrollTop: number,
  travel: number,
  seconds: number,
) {
  // A flick loads the loose edge of each sheet in turn as it passes the rim.
  // Limit page jumps and scrollbar scrubbing to the impulse of one strong flick.
  const impulse = Math.max(-90, Math.min(90, travel));
  for (const sheet of sheets) {
    const phase = scrollTop / 36 - sheet.row * 2.4 + sheet.column * 1.2;
    const exposure = 0.8 + 0.65 * Math.cos(phase);
    sheet.slideSpeed += impulse * (0.23 + 0.08 * sheet.edge);
    sheet.liftSpeed += Math.abs(impulse) * 0.42 * exposure;
  }

  const elapsed = Math.min(seconds, 0.05);
  const steps = Math.max(1, Math.ceil(elapsed * 240));
  const dt = elapsed / steps;
  const behind: Sheet[] = [];
  for (let step = 0; step < steps; step++) {
    behind.length = 0;
    for (const sheet of sheets) {
      sheet.slideSpeed -= (470 * sheet.drift + 21 * sheet.slideSpeed) * dt;
      sheet.drift += sheet.slideSpeed * dt;
      sheet.liftSpeed -= (620 * sheet.lift + 12 * sheet.liftSpeed) * dt;
      sheet.lift += sheet.liftSpeed * dt;

      // Overlapping edges exchange momentum on contact. A pinned focus row
      // outside the virtual range cannot collide with the visible stack.
      const back = behind[sheet.column];
      if (back && back.row + 1 === sheet.row) {
        const overlap = back.lift - sheet.lift - 0.32;
        if (overlap > 0) {
          const impact = Math.max(0, back.liftSpeed - sheet.liftSpeed) * 0.7;
          back.lift -= overlap / 2;
          sheet.lift += overlap / 2;
          back.liftSpeed -= impact;
          sheet.liftSpeed += impact;
        }
      }
      if (sheet.lift < 0) {
        sheet.lift = 0;
        sheet.liftSpeed *= -0.38;
      }
      behind[sheet.column] = sheet;
    }
  }

  return sheets.some(
    (sheet) =>
      Math.abs(sheet.drift) + sheet.lift > 0.006 ||
      Math.abs(sheet.slideSpeed) + Math.abs(sheet.liftSpeed) > 0.14,
  );
}

export function getSheetPose(sheet: Sheet, variant: 'folders' | 'words') {
  const lift = Math.tanh(sheet.lift);
  const drift = Math.tanh(sheet.drift);
  return {
    lift: lift * (variant === 'folders' ? 9 : 6),
    drift: drift * (variant === 'folders' ? 5 : 3),
    rock: sheet.edge * (lift * 0.72 + drift * 0.28),
  };
}
