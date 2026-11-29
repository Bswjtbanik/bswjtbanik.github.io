"use client";

import { useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: reduce)";

function subscribe(cb: () => void) {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", cb);
  return () => mql.removeEventListener("change", cb);
}

/**
 * Hydration-safe reduced-motion preference. The server snapshot (and therefore the hydration
 * render) is always `false`; the real preference applies immediately after hydration.
 * Motion's own `useReducedMotion` reads matchMedia during the first client render, which makes
 * server and client markup diverge for reduced-motion users.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
