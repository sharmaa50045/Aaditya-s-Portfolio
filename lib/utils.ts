export type TabId = "home" | "about" | "work" | "journey" | "contact";

/** Join class names, skipping falsy values. */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** Light haptic tick where supported (Android Chrome). Silently ignored elsewhere. */
export function haptic(ms = 8) {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
  } catch {
    /* noop */
  }
}

/** True on phones/tablets (matches the "app" layout breakpoint). */
export function isAppViewport() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;
}

/** True on devices with a precise pointer that can hover (desktop mice / trackpads). */
export function canHover() {
  return typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

export const easeOutExpo = [0.22, 1, 0.36, 1] as const;

/** Shared spring used by the bottom nav pill (and anything that should feel the same). */
export const navSpring = { type: "spring", stiffness: 420, damping: 34, mass: 0.9 } as const;
