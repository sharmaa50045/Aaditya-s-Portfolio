"use client";

/** Compact sticky app bar: monogram left, "Open to work" + theme toggle right.
 *  Hides while scrolling down, reappears on scroll up, and takes on the tone
 *  (cream / dark / orange) of the section underneath it. */

import { m, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useContent } from "./ContentProvider";
import { useNav } from "./NavProvider";
import { ThemeToggle } from "./ThemeToggle";

export function TopBar() {
  const { profile } = useContent();
  const { goTo, active } = useNav();
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [tone, setTone] = useState("dark");
  const lastY = useRef(0);

  useEffect(() => {
    setTone(document.getElementById(active)?.dataset.tone ?? "cream");
  }, [active]);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY.current;
        if (Math.abs(delta) > 6) {
          setHidden(delta > 0 && y > 120);
          lastY.current = y;
        }
        setScrolled(y > 8);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <m.header
      initial={false}
      animate={{ y: hidden ? "-110%" : "0%" }}
      transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 36 }}
      className={`tone-${tone} fixed inset-x-0 top-0 z-40 text-fg`}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div
        className={`absolute inset-0 -z-10 transition-opacity duration-300 ${scrolled ? "bg-bg/85 opacity-100 shadow-[0_1px_0_var(--line)] backdrop-blur-xl" : "opacity-0"}`}
        aria-hidden
      />
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <button type="button" onClick={() => goTo("home")} className="flex items-center gap-3 rounded-full pr-2">
          <span aria-hidden className="grid size-10 place-items-center rounded-full bg-orange font-display text-sm font-extrabold tracking-tight text-ink">
            {profile.initials}
          </span>
          <span className="sr-only font-display text-[15px] font-bold sm:not-sr-only">{profile.name}</span>
        </button>

        <div className="flex items-center gap-2">
          {profile.openToWork && (
            <span className="flex h-10 items-center gap-2 rounded-full px-3.5 text-[14px] font-medium ring-1 ring-line">
              <span className="relative flex size-2">
                <span className="animate-ping-soft absolute inset-0 rounded-full bg-emerald-500" />
                <span className="relative size-2 rounded-full bg-emerald-500" />
              </span>
              Open to work
            </span>
          )}
          <ThemeToggle />
        </div>
      </div>
    </m.header>
  );
}
