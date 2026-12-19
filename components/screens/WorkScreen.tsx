"use client";

import { m } from "framer-motion";
import { useCallback, useMemo, useRef, useState } from "react";
import type { Project } from "@/lib/content-schema";
import { haptic, navSpring } from "@/lib/utils";
import { useContent } from "../ContentProvider";
import { ProjectCarousel } from "../ProjectCarousel";
import { ProjectSheet } from "../ProjectSheet";
import { Screen, ScreenHeading } from "../Screen";

export function WorkScreen() {
  const { projects: all } = useContent();
  const projects = useMemo(() => all.filter((p) => p.visible), [all]);
  const filters = useMemo(() => ["All", ...Array.from(new Set(projects.map((p) => p.category)))], [projects]);
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState<Project | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const list = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  const onClose = useCallback(() => {
    setOpen(null);
    window.setTimeout(() => opener.current?.focus({ preventScroll: true }), 50);
  }, []);

  return (
    <Screen id="work" label="Projects" tone="dark">
      <ScreenHeading title="Selected work" note={`${projects.length} projects, from live business sites to full-stack stores. Swipe through, and open one for the full case study.`} />

      {filters.length > 2 && (
        <div className="-mx-5 mb-6 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:px-0" data-no-swipe>
          <div role="radiogroup" aria-label="Filter projects" className="inline-flex gap-1">
            {filters.map((f) => {
              const active = f === filter;
              return (
                <button
                  key={f}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    haptic(6);
                    setFilter(f);
                  }}
                  className={`relative h-11 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-colors ${active ? "text-ink" : "text-muted hover:text-fg"}`}
                >
                  {active && <m.span layoutId="filter-pill" transition={navSpring} className="absolute inset-0 rounded-full bg-orange" />}
                  <span className="relative">{f}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <ProjectCarousel
        key={filter}
        projects={list}
        onOpen={(p, el) => {
          opener.current = el;
          haptic(6);
          setOpen(p);
        }}
      />

      <ProjectSheet project={open} onClose={onClose} />
    </Screen>
  );
}
