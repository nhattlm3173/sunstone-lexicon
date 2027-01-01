"use client";

import { animate } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { useNavigationLoading } from "@/components/navigation-loading-context";

const scattered = [
  { left: .08, top: .10, angle: -9 },
  { left: .48, top: .14, angle: 8 },
  { left: .16, top: .31, angle: -5 },
  { left: .42, top: .35, angle: 6 },
  { left: .26, top: .52, angle: -7 },
];

export function useTopicFiling() {
  const drawerRef = useRef<HTMLDivElement>(null);
  const pending = useNavigationLoading();
  // PageReady clears pending navigation when the destination mounts.
  const [fromDesk] = useState(() => pending?.presentation === "overlay" && pending.filingTopics);

  useLayoutEffect(() => {
    const drawer = drawerRef.current;
    if (!fromDesk || !drawer) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;
    const viewport = drawer.querySelector("[data-variant='folders'] [role='region']");
    if (!viewport) return;

    const bounds = viewport.getBoundingClientRect();
    const availableHeight = Math.min(bounds.height, window.innerHeight - bounds.top);
    if (availableHeight < 110) return;
    const folders = [...viewport.querySelectorAll<HTMLElement>("[data-topic-file]")].slice(0, scattered.length);
    if (folders.length === 0) return;

    // Read each shelf position before moving any folder. The virtualizer still measures its row.
    const positions = folders.map((folder) => folder.getBoundingClientRect());
    const compact = bounds.width < 520;
    const size = compact ? .61 : .48;
    const spread = Math.min(availableHeight * .68, 215);
    drawer.dataset.filing = "true";

    const animations = folders.map((folder, index) => {
      const pose = scattered[index];
      const position = positions[index];
      const left = compact ? .07 + pose.left * .45 : pose.left;
      const x = bounds.left + bounds.width * left - position.left;
      const y = bounds.top + 10 + pose.top * spread - position.top;
      const start = `translate(${x}px, ${y}px) scale(${size}) rotate(${pose.angle}deg)`;
      folder.style.transform = start;
      return animate(folder, {
        transform: [
          start,
          `translate(${x * .23}px, ${y * .22 - 15}px) scale(.91) rotate(${pose.angle * .28}deg)`,
          "translate(0px, 0px) scale(1) rotate(0deg)",
        ],
      }, {
        delay: (folders.length - index - 1) * .075,
        duration: .72,
        times: [0, .72, 1],
        ease: [[.23, .74, .3, 1], [.22, .82, .33, 1]],
      });
    });

    function reset() {
      delete drawer?.dataset.filing;
      folders.forEach((folder) => folder.style.removeProperty("transform"));
    }

    function interrupt() {
      animations.forEach((animation) => animation.stop());
      reset();
    }

    void Promise.all(animations).then(reset);
    viewport.addEventListener("wheel", interrupt, { passive: true });
    viewport.addEventListener("touchmove", interrupt, { passive: true });
    window.addEventListener("resize", interrupt);
    reducedMotion.addEventListener("change", interrupt);
    return () => {
      viewport.removeEventListener("wheel", interrupt);
      viewport.removeEventListener("touchmove", interrupt);
      window.removeEventListener("resize", interrupt);
      reducedMotion.removeEventListener("change", interrupt);
      interrupt();
    };
  }, [fromDesk]);

  return drawerRef;
}
