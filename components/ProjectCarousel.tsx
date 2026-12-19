"use client";

/**
 * Horizontal project carousel (native scroll + CSS scroll-snap, so swiping feels like the OS).
 *  • Phone: one card at ~84% width, so the next card peeks in from the right edge
 *  • Tablet: two cards, desktop (≥1024px): three cards
 *  • Arrow buttons + a progress bar show there's more; arrows hide when there's nothing to scroll
 *  • Keyboard: Tab moves card to card (focus scrolls it into view), arrow buttons are focusable
 */

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Project } from "@/lib/content-schema";
import { ProjectMockup } from "./ProjectMockup";

export function ProjectCarousel({ projects, onOpen }: { projects: Project[]; onOpen: (p: Project, el: HTMLElement) => void }) {
  const track = useRef<HTMLUListElement>(null);
  const [state, setState] = useState({ atStart: true, atEnd: false, progress: 0, visible: 1 });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({
      atStart: el.scrollLeft <= 4,
      atEnd: el.scrollLeft >= max - 4,
      progress: max > 0 ? el.scrollLeft / max : 1,
      visible: Math.min(1, el.clientWidth / el.scrollWidth),
    });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [measure, projects.length]);

  /** Scroll by one card (dir = 1 next, -1 previous). */
  const step = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector("li");
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap || "0");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: reduce ? "auto" : "smooth" });
  };

  const scrollable = !(state.atStart && state.atEnd);
  const arrow =
    "grid size-12 place-items-center rounded-full ring-1 ring-line transition-[background-color,opacity,transform] hover:bg-orange hover:text-ink hover:ring-orange active:scale-90 disabled:pointer-events-none disabled:opacity-30";

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Projects">
      <ul
        ref={track}
        data-no-swipe
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overscroll-x-contain px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:scroll-px-0 lg:gap-6 lg:px-0"
      >
        {projects.map((p, i) => (
          <li
            key={p.slug}
            aria-label={`${i + 1} of ${projects.length}`}
            className="flex w-[84%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-3rem)/3)]"
          >
            <button
              type="button"
              onClick={(e) => onOpen(p, e.currentTarget)}
              onFocus={(e) => e.currentTarget.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest" })}
              className="group flex w-full flex-col rounded-[26px] bg-card p-3 text-left ring-1 ring-line transition-[box-shadow,transform] hover:ring-orange/60 active:scale-[0.985]"
            >
              <div className="overflow-hidden rounded-[20px]">
                <div className="transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
                  <ProjectMockup project={p} />
                </div>
              </div>
              <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                <p className="text-[14px] text-muted">
                  {p.category}
                  {p.year ? `, ${p.year}` : ""}
                </p>
                <h3 className="mt-1 font-display text-[1.45rem] font-extrabold leading-tight tracking-tight transition-colors group-hover:text-orange">
                  {p.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[15px] text-muted">{p.tagline}</p>
                <p className="mt-4 line-clamp-1 text-[14px]">{p.tech.join(", ")}</p>
                <span className="mt-auto pt-5 text-[15px] font-semibold underline decoration-line decoration-2 underline-offset-[6px] transition-colors group-hover:decoration-orange">
                  Read case study
                </span>
              </div>
            </button>
          </li>
        ))}
      </ul>

      {scrollable && (
        <div className="mt-7 flex items-center gap-5">
          {/* Progress: the bright segment is the part of the row currently in view */}
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-line" aria-hidden>
            <span
              className="absolute inset-y-0 rounded-full bg-orange transition-[left] duration-150"
              style={{ width: `${state.visible * 100}%`, left: `${state.progress * (1 - state.visible) * 100}%` }}
            />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => step(-1)} disabled={state.atStart} className={arrow} aria-label="Previous projects">
              <ArrowLeft size={20} strokeWidth={2} aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} disabled={state.atEnd} className={arrow} aria-label="Next projects">
              <ArrowRight size={20} strokeWidth={2} aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
