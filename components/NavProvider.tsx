"use client";

/**
 * NavProvider — single source of truth for the active tab.
 *  • Syncs the active tab with scroll position (IntersectionObserver)
 *  • Handles taps from BottomNav / CTAs (goTo)
 *  • Phones: horizontal swipe gestures move between screens, and each jump plays a
 *    direction-aware slide (see <Screen/>) so it feels like switching app screens
 *  • Desktop: Lenis smooth scrolling (synced with GSAP ScrollTrigger)
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type Lenis from "lenis";
import type { TabId } from "@/lib/utils";
import { isAppViewport } from "@/lib/utils";

export const TAB_ORDER: TabId[] = ["home", "about", "work", "journey", "contact"];

export interface NavEvent {
  id: TabId;
  /** +1 = moving forward (content enters from the right), -1 = backward */
  dir: 1 | -1;
  /** Increments on every navigation so repeated taps still animate */
  n: number;
}

interface NavCtx {
  active: TabId;
  navEvent: NavEvent | null;
  goTo: (id: TabId) => void;
  /** Pause/resume page scrolling (used by the project bottom sheet) */
  setScrollLocked: (locked: boolean) => void;
}

const Ctx = createContext<NavCtx | null>(null);

export function useNav() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useNav must be used inside <NavProvider>");
  return ctx;
}

export function NavProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<TabId>("home");
  const [navEvent, setNavEvent] = useState<NavEvent | null>(null);
  const activeRef = useRef<TabId>("home");
  const lockUntil = useRef(0); // ignore IntersectionObserver while a programmatic jump settles
  const lenisRef = useRef<Lenis | null>(null);
  const counter = useRef(0);

  const commit = useCallback((id: TabId) => {
    activeRef.current = id;
    setActive(id);
  }, []);

  // ── Desktop smooth scroll (Lenis), lazy-loaded so phones never download it ──
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!mq.matches || reduce) return;

    let cleanup = () => {};
    let cancelled = false;
    (async () => {
      const [{ default: LenisCtor }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const lenis = new LenisCtor({ lerp: 0.11, wheelMultiplier: 1 });
      lenisRef.current = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    })();
    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  // ── Scroll → active tab ──
  useEffect(() => {
    const sections = TAB_ORDER.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        if (performance.now() < lockUntil.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as TabId;
            if (id !== activeRef.current) commit(id);
          }
        }
      },
      // A thin band around 45% of the viewport decides which screen is "current".
      { rootMargin: "-45% 0px -54% 0px", threshold: 0 },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [commit]);

  // ── Deep links: /#work opens on the Work tab ──
  useEffect(() => {
    const hash = window.location.hash.slice(1) as TabId;
    if (TAB_ORDER.includes(hash) && hash !== "home") {
      requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "auto" });
        commit(hash);
      });
    }
  }, [commit]);

  const goTo = useCallback(
    (id: TabId) => {
      const el = document.getElementById(id);
      if (!el) return;
      const from = TAB_ORDER.indexOf(activeRef.current);
      const to = TAB_ORDER.indexOf(id);
      const dir: 1 | -1 = to >= from ? 1 : -1;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      commit(id);
      history.replaceState(null, "", id === "home" ? window.location.pathname : `#${id}`);

      if (isAppViewport()) {
        // App mode: jump straight to the screen, then <Screen/> slides it in from the side.
        lockUntil.current = performance.now() + 450;
        window.scrollTo({ top: el.offsetTop, behavior: "instant" as ScrollBehavior });
        counter.current += 1;
        setNavEvent({ id, dir, n: counter.current });
        return;
      }

      // Desktop: smooth scroll.
      lockUntil.current = performance.now() + 1400;
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(el, {
          duration: 1.1,
          easing: (t: number) => 1 - Math.pow(1 - t, 4),
          onComplete: () => (lockUntil.current = 0),
        });
      } else {
        el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      }
    },
    [commit],
  );

  // ── Swipe left/right between screens (phones only) ──
  // Native touch listeners are used (not pointer events) so vertical scrolling stays 100% native.
  useEffect(() => {
    let x0 = 0, y0 = 0, t0 = 0, valid = false;
    const onStart = (e: TouchEvent) => {
      if (!isAppViewport() || e.touches.length !== 1) return (valid = false);
      const target = e.target as HTMLElement;
      // Opt-out for horizontal scrollers, forms, open dialogs.
      valid = !target.closest("[data-no-swipe], input, textarea, [role='dialog']");
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
      t0 = performance.now();
    };
    const onEnd = (e: TouchEvent) => {
      if (!valid) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - x0;
      const dy = t.clientY - y0;
      const dt = performance.now() - t0;
      // Threshold: 64px, clearly horizontal, reasonably quick.
      if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6 || dt > 700) return;
      const i = TAB_ORDER.indexOf(activeRef.current);
      const next = TAB_ORDER[i + (dx < 0 ? 1 : -1)];
      if (next) {
        try { navigator.vibrate?.(8); } catch {}
        goTo(next);
      }
    };
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
    };
  }, [goTo]);

  const setScrollLocked = useCallback((locked: boolean) => {
    const lenis = lenisRef.current;
    if (locked) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
  }, []);

  const value = useMemo(() => ({ active, navEvent, goTo, setScrollLocked }), [active, navEvent, goTo, setScrollLocked]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
