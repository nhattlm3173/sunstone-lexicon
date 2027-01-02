import {
  animate,
  cancelFrame,
  frame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from 'motion/react';
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react';
import { drawTicketPaper } from '../lib/draw-ticket-paper';
import {
  getTicketFold,
  getTicketPull,
  getTicketRelease,
  type TicketSheet,
} from '../lib/get-ticket-fold';
import { createTicketTension, relaxed } from '../lib/ticket-tension';

export const ticketCorners = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
] as const;
type Corner = (typeof ticketCorners)[number];

const mouseTear = { distance: 48, slop: 10 };
const touchTear = { distance: 64, slop: 8 };
const emptySheet = {
  width: 0,
  height: 0,
  grab: { x: 0, y: 0 },
  seamAtBottom: true,
};
const flatPaper = getTicketFold(
  emptySheet,
  getTicketPull(emptySheet, emptySheet.grab),
);
type Pull = {
  id: number;
  x: number;
  y: number;
  flipX: number;
  flipY: number;
  moved: boolean;
};

function measurePull(event: PointerEvent<HTMLButtonElement>, pull: Pull) {
  const gesture = event.pointerType === 'mouse' ? mouseTear : touchTear;
  const x = (event.clientX - pull.x) * pull.flipX;
  const y = (event.clientY - pull.y) * pull.flipY;
  return {
    x,
    y,
    moved: Math.hypot(x, y) >= gesture.slop,
    ready: Math.hypot(Math.max(0, x), Math.max(0, y)) >= gesture.distance,
  };
}

export function useTicketTear(onTear: () => void) {
  const reduceMotion = useReducedMotion();
  const sheet = useMotionValue<TicketSheet>(emptySheet);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const opacity = useMotionValue(1);
  const geometry = useMotionValue(flatPaper);
  useEffect(() => {
    let advance = createTicketTension();
    function step({ delta }: { delta: number }) {
      const paper = sheet.get();
      const pull = getTicketPull(paper, { x: x.get(), y: y.get() });
      const spring =
        reduceMotion || !pull.length || !opacity.get()
          ? relaxed
          : advance(pull.reach, paper.width, delta / 1000);
      geometry.set(getTicketFold(paper, pull, spring));
      if (spring.moving) frame.update(step);
    }
    function schedule() {
      frame.update(step);
    }
    const unsubscribe = sheet.on('change', () => {
      advance = createTicketTension();
      schedule();
    });
    const stopX = x.on('change', schedule);
    const stopY = y.on('change', schedule);
    const stopFade = opacity.on('change', (value) => {
      if (!value) schedule();
    });
    return () => {
      unsubscribe();
      stopX();
      stopY();
      stopFade();
      cancelFrame(step);
    };
  }, [geometry, opacity, reduceMotion, sheet, x, y]);
  const paperStyle: MotionStyle & Record<`--${string}`, MotionValue<string>> = {
    '--torn-edge': useTransform(geometry, (value) => value.edge),
    '--fold-angle': useTransform(geometry, (value) => value.angle),
    '--crease': useTransform(() =>
      opacity.get() === 0 ? '150%' : geometry.get().crease,
    ),
  };
  const paperRef = useRef<HTMLCanvasElement>(null);
  useMotionValueEvent(geometry, 'change', (fold) => {
    const canvas = paperRef.current;
    if (!canvas || reduceMotion) return;
    if (fold.length > 0 && opacity.get() > 0) drawTicketPaper(canvas, fold);
    else canvas.width = canvas.height = 1;
  });
  const [corner, setCorner] = useState<Corner>('bottom-right');
  const [readyToTear, setReadyToTear] = useState(false);
  const activePull = useRef<Pull | null>(null);
  const suppressPointerClick = useRef(false);

  useEffect(
    () => () => {
      x.stop();
      y.stop();
      opacity.stop();
    },
    [x, y, opacity],
  );

  function returnCover() {
    setReadyToTear(false);
    animate(x, 0, { duration: 0.22, ease: 'easeOut' });
    animate(y, 0, { duration: 0.22, ease: 'easeOut' });
  }

  function tear() {
    activePull.current = null;
    const end = getTicketRelease(sheet.get(), { x: x.get(), y: y.get() });
    if (reduceMotion) {
      opacity.jump(0);
      x.jump(end.x);
      y.jump(end.y);
    } else {
      const transition = {
        duration: 0.42,
        ease: [0.32, 0, 0.68, 0.85] as const,
      };
      animate(x, end.x, transition);
      animate(y, end.y, transition);
      animate(opacity, 0, { delay: 0.27, duration: 0.15, ease: 'easeIn' });
    }
    onTear();
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0 || activePull.current) return;

    suppressPointerClick.current = false;
    const element = event.target;
    const target =
      element instanceof HTMLElement &&
      ticketCorners.find((option) => option === element.dataset.corner);
    if (!target) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const fromLeft = target.endsWith('left');
    const fromTop = target.startsWith('top');
    setCorner(target);
    x.jump(0);
    y.jump(0);
    sheet.set({
      width: bounds.width,
      height: bounds.height,
      seamAtBottom: !fromTop,
      grab: {
        x: fromLeft
          ? event.clientX - bounds.left
          : bounds.right - event.clientX,
        y: fromTop ? event.clientY - bounds.top : bounds.bottom - event.clientY,
      },
    });
    activePull.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      flipX: fromLeft ? 1 : -1,
      flipY: fromTop ? 1 : -1,
      moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    const pull = activePull.current;
    if (!pull || pull.id !== event.pointerId) return;

    const movement = measurePull(event, pull);
    pull.moved ||= movement.moved;
    setReadyToTear(movement.ready);
    if (!reduceMotion) {
      x.set(movement.x);
      y.set(movement.y);
    }
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    const pull = activePull.current;
    if (!pull || pull.id !== event.pointerId) return;

    activePull.current = null;
    const movement = measurePull(event, pull);
    suppressPointerClick.current = pull.moved || movement.moved;

    if (movement.ready) {
      if (!reduceMotion) {
        x.set(movement.x);
        y.set(movement.y);
      }
      tear();
    } else {
      returnCover();
    }
  }

  function cancelPull(event: PointerEvent<HTMLButtonElement>) {
    if (activePull.current?.id !== event.pointerId) return;

    activePull.current = null;
    suppressPointerClick.current = true;
    returnCover();
  }

  function onClick(event: MouseEvent<HTMLButtonElement>) {
    // Native pointer clicks can follow pointerup after a drag. Keyboard clicks have no click count.
    if (
      event.detail > 0 &&
      (suppressPointerClick.current || activePull.current)
    ) {
      event.preventDefault();
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    sheet.set({
      width: bounds.width,
      height: bounds.height,
      grab: { x: 0, y: 0 },
      seamAtBottom: corner.startsWith('bottom'),
    });
    tear();
  }

  return {
    corner,
    paperStyle,
    paperRef,
    opacity,
    readyToTear,
    buttonHandlers: {
      onClick,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: cancelPull,
      onLostPointerCapture: cancelPull,
    },
  };
}
