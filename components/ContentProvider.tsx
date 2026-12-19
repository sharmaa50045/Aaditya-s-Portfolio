"use client";

import { createContext, useContext } from "react";
import type { SiteContent } from "@/lib/content-schema";

/** Makes the content saved in the admin panel available to every client component. */
const Ctx = createContext<SiteContent | null>(null);

export function ContentProvider({ content, children }: { content: SiteContent; children: React.ReactNode }) {
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>;
}

export function useContent() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useContent must be used inside <ContentProvider>");
  return c;
}
