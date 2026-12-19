"use client";

import { Download } from "lucide-react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useContent } from "../ContentProvider";
import { GitLog } from "../GitLog";
import { LocalTime } from "../LocalTime";
import { useNav } from "../NavProvider";
import { Screen } from "../Screen";
import { Magnetic } from "../ui/Magnetic";

/** Cycles through the roles with a vertical slide. Width is reserved so nothing shifts. */
function RotatingRole({ roles }: { roles: string[] }) {
  const [i, setI] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (roles.length < 2) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % roles.length), 2200);
    return () => window.clearInterval(t);
  }, [roles.length]);
  if (!roles.length) return null;
  return (
    <span className="relative inline-grid h-[1.35em] overflow-hidden align-bottom">
      {roles.map((r) => (
        <span key={r} className="invisible col-start-1 row-start-1" aria-hidden>
          {r}
        </span>
      ))}
      <AnimatePresence mode="popLayout" initial={false}>
        <m.span
          key={roles[i]}
          initial={{ y: reduce ? 0 : "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: reduce ? 0 : "-100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="col-start-1 row-start-1 font-semibold text-fg"
        >
          {roles[i]}
        </m.span>
      </AnimatePresence>
      <span className="sr-only">{roles.join(", ")}</span>
    </span>
  );
}

export function HomeScreen() {
  const { profile } = useContent();
  const { goTo } = useNav();
  const root = useRef<HTMLDivElement>(null);

  // GSAP: hero intro (+ subtle scroll drift on desktop)
  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const splashing = html.dataset.splash === "1";
    const wantsScroll = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)").matches;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;
    const ready = Promise.all([import("gsap"), wantsScroll ? import("gsap/ScrollTrigger") : Promise.resolve(null)]);

    const run = async () => {
      const [{ gsap }, st] = await ready;
      if (cancelled || !root.current) return;
      if (st) gsap.registerPlugin(st.ScrollTrigger);
      ctx = gsap.context(() => {
        if (html.classList.contains("intro")) {
          const tl = gsap.timeline({ defaults: { ease: "expo.out" }, onComplete: () => html.classList.remove("intro") });
          // Headline rises only while the first-visit splash still covers it (never hides seen content).
          if (!reduce && html.dataset.splash === "1") {
            tl.fromTo(".hero-title", { yPercent: 18, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1.2 }, 0.1);
          }
          tl.to(".hero-fade", { opacity: 1, y: 0, duration: 0.9, stagger: 0.09 }, 0.3);
        }
        if (st) {
          gsap.to(".hero-title", {
            yPercent: -12,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.5 },
          });
        }
      }, root);
    };

    if (splashing) window.addEventListener("splash:leaving", run, { once: true });
    else run();
    return () => {
      cancelled = true;
      window.removeEventListener("splash:leaving", run);
      ctx?.revert();
    };
  }, []);

  return (
    <Screen id="home" label="Home" tone="dark" className="flex items-center">
      <div ref={root}>
        <div className="hero-fade mb-10 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-[15px] sm:mb-14">
          <p>
            <span className="font-semibold">{profile.name}</span>
            <span className="text-muted">, {profile.title}</span>
          </p>
          <p className="text-muted">
            <LocalTime timeZone={profile.timezone} className="font-semibold tabular-nums text-fg" /> in {profile.location.split(",")[0]}
          </p>
        </div>

        <h1 className="hero-title text-display max-w-[17ch] font-extrabold">{profile.headline}</h1>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-10">
          <div className="min-w-0 lg:col-span-5">
            <p className="max-w-md text-lg text-muted">
              {profile.intro} Currently shipping with <RotatingRole roles={profile.rotatingRoles} />.
            </p>
            <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <button
                  type="button"
                  onClick={() => goTo("work")}
                  className="inline-flex h-14 items-center rounded-full bg-orange px-7 font-display text-[16px] font-bold text-ink transition-transform active:scale-95"
                >
                  View my work
                </button>
              </Magnetic>
              <Magnetic>
                <a
                  href={profile.resumeUrl}
                  download
                  className="inline-flex h-14 items-center gap-2 rounded-full px-6 font-display text-[16px] font-bold ring-1 ring-line transition-[transform,background-color] hover:bg-white/5 active:scale-95"
                >
                  <Download size={18} strokeWidth={2.2} aria-hidden />
                  Download resume
                </a>
              </Magnetic>
            </div>
            {profile.openToWork && (
              <p className="hero-fade mt-8 flex items-center gap-2.5 text-[15px] text-muted">
                <span className="relative flex size-2">
                  <span className="animate-ping-soft absolute inset-0 rounded-full bg-emerald-400" />
                  <span className="relative size-2 rounded-full bg-emerald-400" />
                </span>
                {profile.availability}
              </p>
            )}
          </div>
          <div className="min-w-0 lg:col-span-7">
            <GitLog />
          </div>
        </div>
      </div>
    </Screen>
  );
}
