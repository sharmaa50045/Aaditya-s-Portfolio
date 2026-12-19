"use client";

/**
 * Full-screen bottom sheet with a project's case study.
 *  • Slides up from the bottom (centered modal on desktop)
 *  • Drag the handle down (or flick) to dismiss; Esc and the close button work too
 *  • Focus moves into the sheet and returns to the card on close; page scroll is locked
 */

import { ArrowUpRight, Check, X } from "lucide-react";
import { AnimatePresence, m, useDragControls, useReducedMotion, type PanInfo } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Project } from "@/lib/content-schema";
import { useNav } from "./NavProvider";
import { ProjectMockup } from "./ProjectMockup";
import { GithubIcon } from "./ui/BrandIcons";

export function ProjectSheet({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const { setScrollLocked } = useNav();
  const reduce = useReducedMotion();
  const drag = useDragControls();
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!project) return;
    setScrollLocked(true);
    const t = window.setTimeout(() => closeBtn.current?.focus(), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // Minimal focus trap
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      setScrollLocked(false);
    };
  }, [project, onClose, setScrollLocked]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) onClose();
  };

  // Portalled to <body> so ancestor transforms (screen transitions, tilt) can't break position: fixed.
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby="sheet-title">
          <m.div
            className="absolute inset-0 bg-[#1C1310]/55 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <m.div
            ref={panel}
            className="tone-cream absolute inset-x-0 bottom-0 mx-auto flex h-[calc(100svh-12px-env(safe-area-inset-top))] max-w-3xl flex-col overflow-hidden rounded-t-[32px] bg-bg shadow-float lg:bottom-[4vh] lg:h-[90vh] lg:rounded-[32px]"
            initial={reduce ? { opacity: 0 } : { y: "100%" }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={reduce ? { opacity: 0 } : { y: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 38 }}
            drag={reduce ? false : "y"}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={onDragEnd}
          >
            {/* Grab handle + header (drag starts here so inner content scrolls normally) */}
            <div
              className="relative shrink-0 cursor-grab touch-none px-5 pb-3 pt-3 active:cursor-grabbing sm:px-8"
              onPointerDown={(e) => drag.start(e)}
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-fg/20" aria-hidden />
              <div className="flex items-center justify-between gap-4">
                <p className="font-display font-bold">Case study</p>
                <button
                  ref={closeBtn}
                  type="button"
                  onClick={onClose}
                  aria-label="Close case study"
                  className="grid size-11 place-items-center rounded-full bg-card ring-1 ring-line transition-transform active:scale-90"
                >
                  <X size={20} strokeWidth={2} aria-hidden />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-8" data-lenis-prevent>
              <ProjectMockup project={project} large />
              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-orange px-3 py-1 text-[13px] font-bold text-ink">{project.category}</span>{project.role && <span className="text-[15px] text-muted">Role: {project.role}</span>}{project.year && <span className="text-[15px] text-muted">{project.year}</span>}
              </div>
              <h2 id="sheet-title" className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
                {project.title}
              </h2>
              <div className="mt-4 space-y-4 text-[17px] leading-relaxed text-muted">
                {project.description.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              <h3 className="mt-8 font-display text-lg font-bold">Highlights</h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {project.highlights.map((h) => (
                  <li key={h} className="flex gap-3 rounded-2xl bg-card p-4 text-[15px] ring-1 ring-line">
                    <Check size={18} strokeWidth={2.4} className="mt-0.5 shrink-0 text-[#9C4421] dark:text-orange" aria-hidden />
                    {h}
                  </li>
                ))}
              </ul>

              <h3 className="mt-8 font-display text-lg font-bold">Tech stack</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {project.tech.map((t) => (
                  <li key={t} className="rounded-full bg-card px-4 py-2 text-sm font-semibold ring-1 ring-line">
                    {t}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap gap-3">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 items-center gap-2 rounded-full bg-ink px-7 font-display font-bold text-sand active:scale-95 dark:bg-orange dark:text-ink"
                  >
                    Live Demo <ArrowUpRight size={18} strokeWidth={2.2} aria-hidden />
                  </a>
                )}
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-14 items-center gap-2 rounded-full bg-card px-7 font-display font-bold ring-1 ring-line active:scale-95"
                  >
                    <GithubIcon size={18} /> View code
                  </a>
                )}
              </div>
            </div>
          </m.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
