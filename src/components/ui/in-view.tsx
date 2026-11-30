"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Renders `children` only once the placeholder comes within `margin` of the viewport — used to keep
 * below-the-fold galleries (and their images and code) out of the initial page load. The fallback
 * should reserve the same size so nothing shifts when the real content mounts.
 */
export function InView({ children, fallback, margin = "400px" }: { children: ReactNode; fallback: ReactNode; margin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || shown) return;
    const io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setShown(true), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [shown, margin]);
  return <div ref={ref}>{shown ? children : fallback}</div>;
}
