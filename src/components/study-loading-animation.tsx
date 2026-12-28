"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { DotLottieReact, setWasmUrl } from "@lottiefiles/dotlottie-react";

setWasmUrl("/animations/dotlottie-player.wasm");

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(onChange: () => void) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function prefersReducedMotion() {
  return window.matchMedia(motionQuery).matches;
}

export function StudyLoadingAnimation() {
  const reducedMotion = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => false);
  return reducedMotion
    ? <Image src="/brand-icon.webp" alt="" width={72} height={72} />
    : <DotLottieReact className="study-loading-lottie" src="/animations/read-book.lottie" autoplay loop />;
}
