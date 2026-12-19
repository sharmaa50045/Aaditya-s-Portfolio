"use client";

/**
 * BottomNav — floating dark pill with an orange "active" pill that glides between tabs.
 *
 * How the motion works:
 *  • The orange background is ONE element shared via `layoutId="nav-pill"`. When the active tab
 *    changes, Framer Motion animates it from the old button's box to the new one (spring 420/34).
 *  • Each <li> has `layout`, so when the active button grows (icon + label) the inactive icons
 *    slide aside with the same spring instead of jumping.
 *  • Icon/label use `layout="position"` so they never stretch during the size animation.
 *  • The label fades + slides in with a short delay; icon colour cross-fades white ↔ dark.
 */

import { House, User, Layers, Briefcase, MessageCircle, type LucideIcon } from "lucide-react";
import { m, useReducedMotion } from "framer-motion";
import { useRef } from "react";
import { useNav, TAB_ORDER } from "./NavProvider";
import type { TabId } from "@/lib/utils";
import { haptic, navSpring } from "@/lib/utils";

const TABS: Record<TabId, { label: string; Icon: LucideIcon }> = {
  home: { label: "Home", Icon: House },
  about: { label: "About", Icon: User },
  work: { label: "Work", Icon: Layers },
  journey: { label: "Journey", Icon: Briefcase },
  contact: { label: "Contact", Icon: MessageCircle },
};

const INK = "#1C1310";
const WHITE = "#FFFFFF";

export function BottomNav() {
  const { active, goTo } = useNav();
  const reduce = useReducedMotion();
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const spring = reduce ? { duration: 0 } : navSpring;

  const select = (id: TabId) => {
    haptic(8);
    goTo(id);
  };

  // Arrow keys move focus AND activate, like a native segmented control. Tab still works normally.
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (i + 1) % TAB_ORDER.length;
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (i - 1 + TAB_ORDER.length) % TAB_ORDER.length;
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = TAB_ORDER.length - 1;
    if (next === null) return;
    e.preventDefault();
    btnRefs.current[next]?.focus();
    select(TAB_ORDER[next]);
  };

  return (
    <nav
      aria-label="Primary"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center"
      style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 18px)" }}
    >
      <m.ul
        initial={reduce ? false : { y: 110, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ ...navSpring, delay: 0.15 }}
        className="shadow-float pointer-events-auto flex h-[72px] w-[92%] max-w-[440px] items-center justify-between rounded-full bg-[#1C1310] p-2 ring-1 ring-white/[0.12] max-[359px]:w-[calc(100%-16px)] max-[359px]:p-1.5 lg:h-16 lg:max-w-[392px] lg:p-1.5"
      >
        {TAB_ORDER.map((id, i) => {
          const { label, Icon } = TABS[id];
          const isActive = active === id;
          return (
            <m.li key={id} layout transition={spring} className="flex">
              <m.button
                ref={(el) => {
                  btnRefs.current[i] = el;
                }}
                type="button"
                onClick={() => select(id)}
                onKeyDown={(e) => onKeyDown(e, i)}
                whileTap={reduce ? undefined : { scale: 0.92 }}
                aria-current={isActive ? "page" : undefined}
                aria-label={label}
                className="relative flex h-14 min-w-11 items-center justify-center rounded-full px-3 outline-offset-2 max-[359px]:px-2.5 sm:min-w-12 lg:h-[52px]"
              >
                {isActive && (
                  <m.span
                    layoutId="nav-pill"
                    transition={spring}
                    className="absolute inset-0 rounded-full bg-[#E8955A]"
                    style={{ borderRadius: 9999 }}
                  />
                )}
                <m.span
                  layout="position"
                  transition={spring}
                  className="relative z-10 flex"
                  initial={false}
                  animate={{ color: isActive ? INK : WHITE, opacity: isActive ? 1 : 0.9 }}
                >
                  <Icon size={22} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden />
                </m.span>
                {isActive && (
                  <m.span
                    layout="position"
                    key={`label-${id}`}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reduce ? 0 : 0.09, duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 whitespace-nowrap pl-2 pr-1 font-display text-[15px] font-semibold tracking-[-0.01em] text-[#1C1310] max-[359px]:text-[14px]"
                    aria-hidden
                  >
                    {label}
                  </m.span>
                )}
              </m.button>
            </m.li>
          );
        })}
      </m.ul>
    </nav>
  );
}
