"use client";

/**
 * Screen — a full-height "app screen" section with a colour tone (cream / dark / accent).
 * When the user switches tabs on a phone (tap or swipe), the content slides in from the side
 * they're travelling towards, so it feels like changing screens in a native app.
 */

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { TabId } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useNav } from "./NavProvider";

export type Tone = "cream" | "dark" | "accent";

export function Screen({
  id,
  label,
  tone,
  children,
  className,
}: {
  id: TabId;
  label: string;
  tone: Tone;
  children: React.ReactNode;
  className?: string;
}) {
  const { navEvent } = useNav();
  const reduce = useReducedMotion();
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!navEvent || navEvent.id !== id || !inner.current) return;
    const keyframes = reduce
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [
          { opacity: 0, transform: `translateX(${navEvent.dir * 64}px) scale(0.985)` },
          { opacity: 1, transform: "none" },
        ];
    inner.current.animate(keyframes, { duration: reduce ? 200 : 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
  }, [navEvent, id, reduce]);

  return (
    <section
      id={id}
      aria-label={label}
      data-tone={tone}
      className={cn(`tone-${tone}`, "relative min-h-svh snap-start overflow-x-clip bg-bg pt-screen pb-screen text-fg", className)}
    >
      <div ref={inner} className="mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12">
        {children}
      </div>
    </section>
  );
}

/** Section heading: a big title and an optional plain-language note on the right. */
export function ScreenHeading({ title, note }: { title: React.ReactNode; note?: React.ReactNode }) {
  return (
    <header className="mb-12 flex flex-col gap-4 border-b border-line pb-8 sm:mb-16 lg:flex-row lg:items-end lg:justify-between">
      <h2 className="text-h2 font-extrabold">{title}</h2>
      {note && <p className="max-w-sm text-[17px] text-muted lg:text-right">{note}</p>}
    </header>
  );
}
