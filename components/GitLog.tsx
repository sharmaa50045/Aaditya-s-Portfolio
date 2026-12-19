"use client";

/**
 * The hero's signature element: a terminal that "replays" the career as a git log.
 * Every line is generated from real content (experience + projects), so it updates from the admin panel.
 * Lines stream in once on load; with reduced motion they're all shown immediately.
 */

import { useEffect, useRef } from "react";
import { useContent } from "./ContentProvider";

/** Deterministic 7-char "commit hash" from a string. */
function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

type Line =
  | { kind: "cmd"; text: string }
  | { kind: "commit"; hash: string; type: string; scope: string; text: string }
  | { kind: "ok"; text: string };

export function GitLog() {
  const c = useContent();
  const box = useRef<HTMLDivElement>(null);
  const projects = c.projects.filter((p) => p.visible);
  const author = c.profile.name.split(" ")[0].toLowerCase();

  const lines: Line[] = [
    { kind: "cmd", text: `git log --oneline --author=${author}` },
    ...c.experience.map((e) => ({
      kind: "commit" as const,
      hash: hash(e.org + e.period),
      type: "work",
      scope: e.period.replace(/\s/g, ""),
      text: `${e.role}, ${e.org}`,
    })),
    ...projects.map((p) => ({
      kind: "commit" as const,
      hash: hash(p.slug),
      type: "ship",
      scope: p.slug,
      text: p.tech.slice(0, 3).join(", "),
    })),
    { kind: "cmd", text: "npm run status" },
    { kind: "ok", text: `${projects.length} projects shipped${c.profile.openToWork ? ", open to work" : ""}` },
  ];

  // Stream the lines in, one every ~150ms.
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("log-wait") || !box.current) return;
    const els = Array.from(box.current.querySelectorAll<HTMLElement>(".log-line"));
    const timers: number[] = [];
    const start = () => {
      els.forEach((el, i) => timers.push(window.setTimeout(() => el.classList.add("on"), i * 150)));
      timers.push(window.setTimeout(() => html.classList.remove("log-wait"), els.length * 150 + 300));
    };
    const w = window as Window & { __splashDone?: boolean };
    if (html.dataset.splash === "1" && !w.__splashDone) {
      window.addEventListener("splash:leaving", () => timers.push(window.setTimeout(start, 500)), { once: true });
    } else {
      timers.push(window.setTimeout(start, 450));
    }
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div
      ref={box}
      className="overflow-hidden rounded-[20px] bg-[#0c0806] font-mono text-[12.5px] leading-[1.85] text-[#d9cfc3] ring-1 ring-white/10 shadow-float sm:text-[13.5px]"
      role="img"
      aria-label={`Work history: ${lines
        .filter((l) => l.kind === "commit")
        .map((l) => (l as Extract<Line, { kind: "commit" }>).text)
        .join("; ")}`}
    >
      <div className="flex items-center gap-2 border-b border-white/[0.08] px-4 py-3">
        <span className="size-2.5 rounded-full bg-[#E8955A]" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="ml-2 text-[12px] text-white/60">~/{author}/portfolio</span>
      </div>
      <div className="px-4 py-4 sm:px-5" aria-hidden>
        {lines.map((l, i) => (
          <div key={i} className="log-line flex min-w-0 gap-3 whitespace-nowrap">
            {l.kind === "cmd" && (
              <>
                <span className="text-[#E8955A]">$</span>
                <span className="truncate text-white">{l.text}</span>
              </>
            )}
            {l.kind === "commit" && (
              <>
                <span className="shrink-0 text-[#c9a227]">{l.hash}</span>
                <span className="min-w-0 truncate">
                  <span className={l.type === "ship" ? "text-[#8fd4a6]" : "text-[#9fc3ff]"}>{l.type}</span>
                  <span className="text-white/60">({l.scope}): </span>
                  {l.text}
                </span>
              </>
            )}
            {l.kind === "ok" && (
              <>
                <span className="text-[#8fd4a6]">✓</span>
                <span className="truncate text-white">
                  {l.text}
                  <span className="caret ml-1 inline-block h-[1.05em] w-[0.55em] translate-y-[0.18em] bg-[#E8955A]" />
                </span>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
