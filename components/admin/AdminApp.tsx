"use client";

/**
 * Admin panel shell: navigation, the editable draft, and publishing.
 * Edits stay in a local draft until "Save changes"; then the content is validated on the server,
 * stored (MongoDB), and the public site regenerates within seconds.
 */

import { Briefcase, ExternalLink, Inbox, LayoutDashboard, Layers, LogOut, Phone, User, Wrench, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { ContactMessage, SiteContent } from "@/lib/content-schema";
import type { DbStatus } from "@/lib/store";
import { cn } from "@/lib/utils";
import { MessagesSection } from "./Messages";
import { ContactSection, JourneySection, Overview, ProfileSection, ProjectsSection, SkillsSection } from "./sections";
import { Button } from "./ui";

const NAV: { id: string; label: string; Icon: LucideIcon; blurb: string }[] = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard, blurb: "A quick look at your site and inbox." },
  { id: "profile", label: "Profile & about", Icon: User, blurb: "Your name, headline, about text and numbers." },
  { id: "projects", label: "Projects", Icon: Layers, blurb: "Add, reorder, hide and edit case studies." },
  { id: "journey", label: "Experience", Icon: Briefcase, blurb: "Roles, education and certifications." },
  { id: "skills", label: "Skills & services", Icon: Wrench, blurb: "Your toolkit and what you build." },
  { id: "contact", label: "Contact & links", Icon: Phone, blurb: "Email, phone, WhatsApp and social links." },
  { id: "messages", label: "Inbox", Icon: Inbox, blurb: "Messages from your contact form." },
];

export function AdminApp({
  initialContent,
  initialMessages,
  dbStatus,
}: {
  initialContent: SiteContent;
  initialMessages: ContactMessage[];
  dbStatus: DbStatus;
}) {
  const [saved, setSaved] = useState(initialContent);
  const [draft, setDraft] = useState(initialContent);
  const [messages, setMessages] = useState(initialMessages);
  const [section, setSection] = useState("overview");
  const [saving, setSaving] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Keep the active tab visible in the scrollable mobile tab row.
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [section]);

  const dirty = useMemo(() => JSON.stringify(saved) !== JSON.stringify(draft), [saved, draft]);
  const unread = messages.filter((m) => !m.read).length;
  const set = useCallback((fn: (d: SiteContent) => void) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
  }, []);

  // Remember the open section across reloads (#projects etc.)
  useEffect(() => {
    const h = window.location.hash.slice(1);
    if (NAV.some((n) => n.id === h)) setSection(h);
  }, []);
  const go = (id: string) => {
    setSection(id);
    history.replaceState(null, "", `#${id}`);
    window.scrollTo({ top: 0 });
  };

  const save = useCallback(async () => {
    if (!dirty || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft) });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (res.status === 401) throw new Error("Your session expired. Sign in again in a new tab, then save.");
      if (!res.ok) throw new Error(json.error || "Couldn't save.");
      setSaved(draft);
      toast.success("Changes saved. Your site is updated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't save.");
    } finally {
      setSaving(false);
    }
  }, [dirty, saving, draft]);

  // Ctrl/Cmd + S saves; warn before leaving with unsaved changes.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        save();
      }
    };
    const onLeave = (e: BeforeUnloadEvent) => {
      if (dirty) e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, [save, dirty]);

  const logout = async () => {
    if (dirty && !window.confirm("You have unsaved changes. Log out anyway?")) return;
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const current = NAV.find((n) => n.id === section)!;

  return (
    <div className="min-h-svh bg-cream text-ink lg:grid lg:grid-cols-[264px_1fr]">
      {/* Sidebar (desktop) / top bar + tabs (mobile) */}
      <aside className="sticky top-0 z-30 bg-ink text-sand lg:h-svh lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-3 px-4 py-3 lg:px-5 lg:py-6">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-orange font-display text-sm font-extrabold text-ink">{draft.profile.initials}</span>
            <div className="leading-tight">
              <p className="font-display font-bold">{draft.profile.name}</p>
              <p className="text-[13px] text-sand/60">Site admin</p>
            </div>
          </div>
          <div className="flex gap-1 lg:hidden">
            <a href="/" target="_blank" rel="noopener" className="grid size-10 place-items-center rounded-full text-sand ring-1 ring-white/15" aria-label="View site in a new tab">
              <ExternalLink size={17} aria-hidden />
            </a>
            <button type="button" onClick={logout} className="grid size-10 place-items-center rounded-full text-sand ring-1 ring-white/15" aria-label="Log out">
              <LogOut size={17} aria-hidden />
            </button>
          </div>
        </div>
        <nav ref={navRef} aria-label="Admin sections" className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
          {NAV.map(({ id, label, Icon }) => {
            const active = id === section;
            return (
              <button
                key={id}
                type="button"
                onClick={() => go(id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-11 shrink-0 items-center gap-3 rounded-full px-4 text-[15px] font-semibold transition-colors lg:rounded-xl",
                  active ? "bg-orange text-ink" : "text-sand/75 hover:bg-white/5 hover:text-sand",
                )}
              >
                <Icon size={18} strokeWidth={2} aria-hidden />
                {label}
                {id === "messages" && unread > 0 && (
                  <span className={cn("ml-auto rounded-full px-2 text-[12px] font-bold tabular-nums", active ? "bg-ink text-sand" : "bg-orange text-ink")}>{unread}</span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="mt-8 hidden space-y-1 border-t border-white/10 px-3 py-4 lg:block">
          <a href="/" target="_blank" rel="noopener" className="flex h-11 items-center gap-3 rounded-xl px-4 text-[15px] font-semibold text-sand/75 hover:bg-white/5 hover:text-sand">
            <ExternalLink size={18} aria-hidden /> View site
          </a>
          <button type="button" onClick={logout} className="flex h-11 w-full items-center gap-3 rounded-xl px-4 text-[15px] font-semibold text-sand/75 hover:bg-white/5 hover:text-sand">
            <LogOut size={18} aria-hidden /> Log out
          </button>
        </div>
      </aside>

      <main className="min-w-0 px-4 pb-32 pt-6 sm:px-8 lg:px-12 lg:pt-10">
        <div className="mx-auto max-w-4xl">
          <header className="mb-8">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{current.label}</h1>
            <p className="mt-1.5 text-[15px] text-[#6b5b4f]">{current.blurb}</p>
          </header>

          {section === "overview" && <Overview c={draft} messages={messages} db={dbStatus} go={go} />}
          {section === "profile" && <ProfileSection c={draft} set={set} />}
          {section === "projects" && <ProjectsSection c={draft} set={set} />}
          {section === "journey" && <JourneySection c={draft} set={set} />}
          {section === "skills" && <SkillsSection c={draft} set={set} />}
          {section === "contact" && <ContactSection c={draft} set={set} />}
          {section === "messages" && <MessagesSection messages={messages} setMessages={setMessages} />}
        </div>
      </main>

      {/* Save bar: appears whenever there are unsaved edits */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 transition-transform duration-300 lg:left-[264px]",
          dirty ? "translate-y-0" : "translate-y-[140%]",
        )}
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 14px)" }}
        aria-hidden={!dirty}
      >
        <div className="flex w-full max-w-2xl items-center gap-3 rounded-full bg-ink py-2 pl-5 pr-2 text-sand shadow-float">
          <p className="min-w-0 flex-1 truncate text-[15px] font-medium">
            Unsaved<span className="hidden min-[400px]:inline"> changes</span>
          </p>
          <Button variant="ghost" className="text-sand ring-white/20 hover:bg-white/10" onClick={() => setDraft(saved)} tabIndex={dirty ? 0 : -1}>
            Discard
          </Button>
          <Button onClick={save} disabled={saving} tabIndex={dirty ? 0 : -1}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </div>
    </div>
  );
}
