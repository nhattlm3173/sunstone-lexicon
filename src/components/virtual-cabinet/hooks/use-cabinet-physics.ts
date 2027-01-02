import { cancelFrame, frame } from 'motion/react';
import { useEffect } from 'react';
import { createSheet, getSheetPose, stepCabinet } from '../lib/cabinet-physics';

export function useCabinetPhysics(
  scrollElement: HTMLDivElement | null,
  variant: 'folders' | 'words',
) {
  useEffect(() => {
    if (!scrollElement) return;

    const viewport = scrollElement;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mounted = new Map<HTMLElement, ReturnType<typeof createSheet>>();
    let previousTop = viewport.scrollTop;
    let travel = 0;

    function reset() {
      cancelFrame(update);
      travel = 0;
      for (const { style } of mounted.keys()) {
        style.removeProperty('--lift');
        style.removeProperty('--drift');
        style.removeProperty('--rock');
        style.removeProperty('--pitch');
      }
      mounted.clear();
    }

    function update({ delta }: { delta: number }) {
      // Animate only the cells. The virtualizer always measures stationary rows.
      const cells = viewport.querySelectorAll<HTMLElement>('[data-index] > *');
      const sheets = Array.from(cells, (cell) => {
        const row = Number(cell.parentElement?.dataset.index);
        const column = cell.previousElementSibling ? 1 : 0;
        const sheet = mounted.get(cell);
        return sheet?.row === row && sheet.column === column
          ? sheet
          : createSheet(row, column);
      });
      const moving = stepCabinet(sheets, previousTop, travel, delta / 1000);
      travel = 0;
      if (!moving) return reset();

      mounted.clear();
      cells.forEach((cell, index) => {
        const sheet = sheets[index];
        mounted.set(cell, sheet);
        const { lift, drift, rock } = getSheetPose(sheet, variant);
        cell.style.setProperty('--lift', lift.toFixed(2) + 'px');
        cell.style.setProperty('--drift', drift.toFixed(2) + 'px');
        cell.style.setProperty('--rock', rock.toFixed(3) + 'deg');
        cell.style.setProperty('--pitch', (-lift * 0.5).toFixed(2) + 'deg');
      });
      frame.update(update);
    }

    function onScroll() {
      const top = viewport.scrollTop;
      if (!reducedMotion.matches) {
        travel += top - previousTop;
        frame.update(update);
      }
      previousTop = top;
    }

    viewport.addEventListener('scroll', onScroll, { passive: true });
    reducedMotion.addEventListener('change', reset);
    return () => {
      viewport.removeEventListener('scroll', onScroll);
      reducedMotion.removeEventListener('change', reset);
      reset();
    };
  }, [scrollElement, variant]);
}
