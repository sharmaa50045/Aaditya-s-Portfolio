"use client";

/**
 * First-visit splash. Markup is server-rendered but hidden by CSS unless the inline head
 * script set <html data-splash="1"> (first visit only) — so returning visitors never see a flash.
 * Duration ≤ 1.4s, skippable by tap / click / any key.
 */

import { useCallback, useEffect, useState } from "react";
import { useContent } from "./ContentProvider";

export function Splash() {
  const { profile } = useContent();
  const [leaving, setLeaving] = useState(false);

  const finish = useCallback(() => {
    // Lets the hero start its word reveal underneath while the splash fades.
    window.dispatchEvent(new Event("splash:leaving"));
    setLeaving(true);
    try {
      localStorage.setItem("as-visited", "1");
    } catch {}
    window.setTimeout(() => {
      document.documentElement.removeAttribute("data-splash");
      (window as Window & { __splashDone?: boolean }).__splashDone = true;
      window.dispatchEvent(new Event("splash:done"));
    }, 380);
  }, []);

  useEffect(() => {
    if (document.documentElement.dataset.splash !== "1") {
      (window as Window & { __splashDone?: boolean }).__splashDone = true;
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = window.setTimeout(finish, reduce ? 400 : 1000); // + 380ms exit ≈ 1.4s total
    const skip = () => finish();
    window.addEventListener("keydown", skip, { once: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", skip);
    };
  }, [finish]);

  return (
    <div
      className="splash fixed inset-0 z-[100] cursor-pointer items-center justify-center bg-[#1C1310] transition-[opacity,transform] duration-[380ms] ease-out"
      style={{ opacity: leaving ? 0 : 1, transform: leaving ? "scale(1.04)" : "none" }}
      onClick={finish}
      role="presentation"
    >
      <div className="flex flex-col items-center gap-5">
        <div className="splash-mark relative grid size-24 place-items-center rounded-[30px] bg-[#E8955A]">
          <span className="font-display text-4xl font-extrabold tracking-tight text-[#1C1310]">{profile.initials}</span>
        </div>
        <div className="h-1 w-24 overflow-hidden rounded-full bg-white/10">
          <div className="splash-bar h-full rounded-full bg-[#E8955A]" />
        </div>
        <span className="text-xs text-white/50">Tap to skip</span>
      </div>
      <style>{`
        .splash-mark { animation: splash-in .7s cubic-bezier(.22,1,.36,1) both; }
        .splash-bar { animation: splash-bar 1s cubic-bezier(.65,0,.35,1) both; transform-origin: left; }
        @keyframes splash-in { from { opacity: 0; transform: scale(.6) rotate(-8deg); border-radius: 60px; } }
        @keyframes splash-bar { from { transform: scaleX(0); } }
        @media (prefers-reduced-motion: reduce) { .splash-mark, .splash-bar { animation: none; } }
      `}</style>
    </div>
  );
}
