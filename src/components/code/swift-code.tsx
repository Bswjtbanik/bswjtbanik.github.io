"use client";

import { useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { tokenColor, tokenize } from "./swift";

/**
 * Highlighted Swift snippet with an optional "typing" reveal. The full source is always
 * present for assistive tech (visually hidden), so the animation never hides content.
 */
export function SwiftCode({
  code,
  typing = false,
  speed = 18,
  lineNumbers = true,
  className = "",
  startDelay = 400,
  language = "swift",
}: {
  code: string;
  typing?: boolean;
  speed?: number;
  lineNumbers?: boolean;
  className?: string;
  startDelay?: number;
  language?: "swift" | "yaml";
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLPreElement>(null);
  // Only type while on screen; display:none ancestors never intersect, so hidden copies stay idle.
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const animate = typing && !reduce;
  const [shown, setShown] = useState(animate ? 0 : code.length);

  useEffect(() => {
    if (!animate || !inView) return;
    let i = 0;
    let id: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      id = setInterval(() => {
        // Type faster through whitespace so indentation doesn't feel sluggish.
        i += /\s/.test(code[i] ?? "") ? 3 : 1;
        setShown(Math.min(i, code.length));
        if (i >= code.length && id) clearInterval(id);
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(start);
      if (id) clearInterval(id);
    };
  }, [animate, inView, code, speed, startDelay]);

  const visible = animate ? code.slice(0, shown) : code;
  const lines = useMemo(() => visible.split("\n"), [visible]);
  const total = code.split("\n").length;

  return (
    <pre
      ref={ref}
      className={`font-mono leading-[1.7] ${/text-\[/.test(className) ? "" : "text-[13px]"} ${className}`}
    >
      <span className="sr-only">{code}</span>
      <code aria-hidden className="grid">
        {Array.from({ length: total }).map((_, li) => {
          const line = lines[li];
          const isLast = li === lines.length - 1;
          return (
            <span key={li} className="flex min-h-[1.7em]">
              {lineNumbers ? (
                <span className="mr-5 inline-block w-5 shrink-0 select-none text-right text-[var(--code-comment)]">
                  {li + 1}
                </span>
              ) : null}
              <span className="whitespace-pre">
                {line !== undefined
                  ? tokenize(line, language).map((t, ti) => (
                      <span key={ti} style={{ color: tokenColor[t.kind] }}>
                        {t.text}
                      </span>
                    ))
                  : null}
                {animate && isLast && shown < code.length ? (
                  <span className="caret ml-px inline-block h-[1.15em] w-[2px] translate-y-[0.2em] bg-accent" />
                ) : null}
              </span>
            </span>
          );
        })}
      </code>
    </pre>
  );
}
