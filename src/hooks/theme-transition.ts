"use client";

import { flushSync } from "react-dom";
import { savePreference } from "./use-preference";

// Magic UI's star reveal, adapted to the shared CoolBoard appearance store.
let current: ViewTransition | undefined;

export function toggleAppearance(day: boolean) {
  const update = () => savePreference("cb-workspace-appearance", day ? "night" : "day");
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    update();
    return;
  }

  current?.skipTransition();
  const root = document.documentElement;
  // Center the reveal so all five points are visible even from a corner toggle.
  const x = innerWidth / 2;
  const y = innerHeight / 2;
  const diagonal = Math.hypot(x,y);

  // The star's inner points must clear even the most distant corner.
  const star = (radius: number) => {
    const points = Array.from({ length: 10 }, (_, i) => {
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const r = i % 2 ? radius * 0.46 : radius;
      return `${x + Math.cos(angle) * r}px ${y + Math.sin(angle) * r}px`;
    });
    return "polygon(" + points.join(",") + ")";
  };

  root.classList.add("cb-star");
  const transition = document.startViewTransition(() => flushSync(update));
  current = transition;
  void transition.ready.then(() => {
    if (current !== transition) return;
    root.animate([
      {clipPath:star(0)},
      {clipPath:star(Math.min(x,y)*0.69),offset:0.34},
      {clipPath:star(Math.min(x,y)*0.98),offset:0.56},
      {clipPath:star(diagonal/0.46+2)}
    ],{
      duration:900,
      easing:"cubic-bezier(.32,.15,.58,.96)",
      pseudoElement:"::view-transition-new(root)",
      fill:"both"
    });
  },()=>{ /* A later toggle skipped this transition. */ });
  void transition.finished.finally(() => {
    if (current !== transition) return;
    current = undefined;
    root.classList.remove("cb-star");

  });
}
