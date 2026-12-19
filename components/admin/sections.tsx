"use client";

/** Editors for each part of the site. All edits go to the shared draft; "Save changes" publishes them. */

import { ChevronDown, Eye, EyeOff, Plus, Star } from "lucide-react";
import { useState } from "react";
import type { ContactMessage, Project, SiteContent } from "@/lib/content-schema";
import type { DbStatus } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button, Field, ItemControls, LinesField, Panel, TagInput, TextArea, TextField, Toggle, inputCls, move } from "./ui";

export type Setter = (fn: (draft: SiteContent) => void) => void;
type Props = { c: SiteContent; set: Setter };

// ───────────────────────── Database status ─────────────────────────
function DbCard({ db }: { db: DbStatus }) {
  const tone = db.ok && db.mode === "mongodb" ? "ok" : db.ok ? "warn" : "error";
  const dot = { ok: "bg-emerald-500", warn: "bg-orange", error: "bg-[#d2452f]" }[tone];
  let title = "";
  let body = "";
  if (db.mode === "mongodb" && db.ok) {
    title = `Connected to MongoDB (${db.database})`;
    body = db.hasContent
      ? `Your edits are saved in the database. ${db.messages ?? 0} message${db.messages === 1 ? "" : "s"} stored.`
      : "Connected. The site is still showing the default content: press Save changes once to store it in the database.";
  } else if (db.mode === "mongodb") {
    title = "Can't reach MongoDB";
    body = `${db.error ?? "Unknown error."} The site keeps showing the last content it had; saving won't work until this is fixed.`;
  } else if (db.mode === "file") {
    title = "Not connected to MongoDB yet";
    body = "Edits are saved to local files on this computer. Add MONGODB_URI to .env.local (and to Vercel) to save them in your database.";
  } else {
    title = "Saving is turned off";
    body = "Add MONGODB_URI in your Vercel environment variables and redeploy. Until then the site shows the default content.";
  }
  return (
    <div className="flex gap-4 rounded-[20px] bg-ink p-5 text-sand sm:p-6" role="status">
      <span className={cn("mt-2 size-2.5 shrink-0 rounded-full", dot)} aria-hidden />
      <div>
        <p className="font-display text-lg font-bold">{title}</p>
        <p className="mt-1 max-w-2xl text-[15px] text-sand/75">{body}</p>
      </div>
    </div>
  );
}

// ───────────────────────── Overview ─────────────────────────
export function Overview({
  c,
  messages,
  db,
  go,
}: {
  c: SiteContent;
  messages: ContactMessage[];
  db: DbStatus;
  go: (s: string) => void;
}) {
  const unread = messages.filter((m) => !m.read).length;
  const visible = c.projects.filter((p) => p.visible).length;
  const stats = [
    { label: "Unread messages", value: unread, to: "messages" },
    { label: "Projects on the site", value: `${visible}/${c.projects.length}`, to: "projects" },
    { label: "Experience entries", value: c.experience.length, to: "journey" },
    { label: "Skill groups", value: c.skills.length, to: "skills" },
  ];
  return (
    <div className="space-y-6">
      <DbCard db={db} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => go(s.to)}
            className="rounded-[20px] bg-sand p-5 text-left ring-1 ring-ink/10 transition hover:ring-ink/25"
          >
            <span className="block font-display text-4xl font-extrabold tabular-nums text-ink">{s.value}</span>
            <span className="mt-1 block text-[14px] text-[#6b5b4f]">{s.label}</span>
          </button>
        ))}
      </div>

      <Panel
        title="Latest messages"
        description="From the contact form on your site."
        actions={
          <Button variant="ghost" onClick={() => go("messages")}>
            Open inbox
          </Button>
        }
      >
        {messages.length === 0 ? (
          <p className="text-[15px] text-[#6b5b4f]">No messages yet. They'll show up here when someone uses the contact form.</p>
        ) : (
          <ul className="divide-y divide-ink/10">
            {messages.slice(0, 4).map((m) => (
              <li key={m.id} className="flex items-start gap-3 py-3">
                <span className={cn("mt-2 size-2 shrink-0 rounded-full", m.read ? "bg-transparent" : "bg-orange")} aria-label={m.read ? undefined : "Unread"} />
                <div className="min-w-0">
                  <p className="font-semibold text-ink">
                    {m.name} <span className="font-normal text-[#6b5b4f]">{new Date(m.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  </p>
                  <p className="truncate text-[14px] text-[#6b5b4f]">{m.message}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

// ───────────────────────── Profile & about ─────────────────────────
export function ProfileSection({ c, set }: Props) {
  const p = c.profile;
  return (
    <div className="space-y-6">
      <Panel title="Hero" description="The first thing visitors see.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Full name" value={p.name} onChange={(v) => set((d) => void (d.profile.name = v))} />
          <TextField label="Initials" hint="Shown in the logo and app icon area." value={p.initials} onChange={(v) => set((d) => void (d.profile.initials = v.slice(0, 3)))} />
          <TextField label="Title" value={p.title} onChange={(v) => set((d) => void (d.profile.title = v))} />
          <TextField label="Location" value={p.location} onChange={(v) => set((d) => void (d.profile.location = v))} />
        </div>
        <TextArea label="Headline" rows={2} value={p.headline} onChange={(v) => set((d) => void (d.profile.headline = v))} />
        <TextArea label="Intro" rows={2} value={p.intro} onChange={(v) => set((d) => void (d.profile.intro = v))} />
        <TagInput label="Rotating technologies" hint="Cycles after “Currently shipping with”." value={p.rotatingRoles} onChange={(v) => set((d) => void (d.profile.rotatingRoles = v))} />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Resume link" hint="A file in /public (e.g. /Aaditya_Sharma_Resume.pdf) or a full URL." value={p.resumeUrl} onChange={(v) => set((d) => void (d.profile.resumeUrl = v))} />
          <TextField label="Timezone" hint="Used for the live clock, e.g. Asia/Kolkata." value={p.timezone} onChange={(v) => set((d) => void (d.profile.timezone = v))} />
        </div>
        <Toggle label="Open to work" hint="Shows the green status in the top bar and hero." checked={p.openToWork} onChange={(v) => set((d) => void (d.profile.openToWork = v))} />
        {p.openToWork && <TextField label="Availability line" value={p.availability} onChange={(v) => set((d) => void (d.profile.availability = v))} />}
      </Panel>

      <Panel title="About">
        <TextArea label="Statement" hint="The large sentence at the top of the About section." rows={3} value={c.about.statement} onChange={(v) => set((d) => void (d.about.statement = v))} />
        <TextArea label="Summary" rows={5} value={c.about.summary} onChange={(v) => set((d) => void (d.about.summary = v))} />
        <div>
          <p className="mb-2 text-[14px] font-semibold text-ink">Numbers</p>
          <div className="space-y-3">
            {c.about.stats.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_auto] items-end gap-3 rounded-2xl bg-white/60 p-3 ring-1 ring-ink/10 sm:grid-cols-[110px_80px_1fr_auto]">
                <TextField
                  label="Number"
                  type="text"
                  value={s.value === null ? s.text : String(s.value)}
                  hint="Or a short word like BCA"
                  onChange={(v) =>
                    set((d) => {
                      const n = Number(v);
                      if (v.trim() !== "" && Number.isFinite(n)) {
                        d.about.stats[i].value = n;
                        d.about.stats[i].text = "";
                      } else {
                        d.about.stats[i].value = null;
                        d.about.stats[i].text = v.slice(0, 12);
                      }
                    })
                  }
                />
                <TextField label="Suffix" value={s.suffix} placeholder="+" onChange={(v) => set((d) => void (d.about.stats[i].suffix = v.slice(0, 4)))} className="hidden sm:block" />
                <TextField label="Label" value={s.label} onChange={(v) => set((d) => void (d.about.stats[i].label = v))} className="col-span-2 sm:col-span-1" />
                <ItemControls
                  index={i}
                  length={c.about.stats.length}
                  name={s.label || "number"}
                  onMove={(a, b) => set((d) => void (d.about.stats = move(d.about.stats, a, b)))}
                  onDelete={() => set((d) => void d.about.stats.splice(i, 1))}
                />
              </div>
            ))}
          </div>
          {c.about.stats.length < 6 && (
            <Button variant="ghost" className="mt-3" onClick={() => set((d) => void d.about.stats.push({ value: 0, suffix: "", text: "", label: "New number" }))}>
              <Plus size={16} aria-hidden /> Add number
            </Button>
          )}
        </div>
      </Panel>

      <Panel title="Search & footer">
        <TextArea label="Search description" hint="Shown by Google and when the link is shared. Aim for 140–160 characters." rows={3} value={c.seo.description} onChange={(v) => set((d) => void (d.seo.description = v))} />
        <p className="-mt-3 text-[13px] text-[#6b5b4f]">{c.seo.description.length} characters</p>
        <TextField label="Footer text" value={c.footerText} onChange={(v) => set((d) => void (d.footerText = v))} />
      </Panel>
    </div>
  );
}

// ───────────────────────── Projects ─────────────────────────
function ProjectEditor({ p, i, set, all }: { p: Project; i: number; set: Setter; all: Project[] }) {
  const upd = (fn: (x: Project) => void) => set((d) => fn(d.projects[i]));
  const dupSlug = all.some((o, j) => j !== i && o.slug === p.slug);
  return (
    <div className="space-y-5 border-t border-ink/10 pt-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Title" value={p.title} onChange={(v) => upd((x) => void (x.title = v))} />
        <TextField
          label="URL slug"
          hint={dupSlug ? "Another project already uses this slug." : "Lowercase letters, numbers and dashes."}
          value={p.slug}
          onChange={(v) => upd((x) => void (x.slug = v.toLowerCase().replace(/[^a-z0-9-]/g, "-")))}
        />
      </div>
      <TextField label="One-line summary" value={p.tagline} onChange={(v) => upd((x) => void (x.tagline = v))} />
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Category">
          <select value={p.category} onChange={(e) => upd((x) => void (x.category = e.target.value as Project["category"]))} className={inputCls}>
            <option>Full-Stack</option>
            <option>Frontend</option>
            <option>Backend</option>
          </select>
        </Field>
        <TextField label="Your role" value={p.role} placeholder="Full-stack" onChange={(v) => upd((x) => void (x.role = v))} />
        <TextField label="Year" value={p.year} placeholder="2025" onChange={(v) => upd((x) => void (x.year = v))} />
      </div>
      <LinesField label="Case study" paragraphs rows={6} value={p.description} onChange={(v) => upd((x) => void (x.description = v))} />
      <LinesField label="Highlights" rows={4} value={p.highlights} onChange={(v) => upd((x) => void (x.highlights = v))} />
      <TagInput label="Tech stack" value={p.tech} onChange={(v) => upd((x) => void (x.tech = v))} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Live demo URL" hint="Leave empty to hide the button." value={p.live ?? ""} onChange={(v) => upd((x) => void (x.live = v.trim() ? v : null))} />
        <TextField label="GitHub URL" hint="Leave empty to hide the button." value={p.github ?? ""} onChange={(v) => upd((x) => void (x.github = v.trim() ? v : null))} />
      </div>
      <TextField
        label="Screenshot URL"
        hint="Optional. Put an image in /public (e.g. /projects/store.png) or paste a full https:// link. Without one, an illustration is drawn."
        value={p.image}
        onChange={(v) => upd((x) => void (x.image = v))}
      />
      <div className="grid gap-5 sm:grid-cols-3">
        {[0, 1].map((k) => (
          <Field key={k} label={k === 0 ? "Colour 1" : "Colour 2"}>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={p.gradient[k]}
                onChange={(e) => upd((x) => void (x.gradient[k] = e.target.value))}
                className="h-11 w-14 cursor-pointer rounded-xl ring-1 ring-ink/15"
                aria-label={`Illustration colour ${k + 1}`}
              />
              <code className="text-[14px] text-[#6b5b4f]">{p.gradient[k]}</code>
            </div>
          </Field>
        ))}
        <TextField label="Address in illustration" value={p.mockUrl} onChange={(v) => upd((x) => void (x.mockUrl = v))} />
      </div>
    </div>
  );
}

export function ProjectsSection({ c, set }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const addProject = () => {
    set((d) => {
      let slug = "new-project";
      for (let n = 2; d.projects.some((p) => p.slug === slug); n++) slug = `new-project-${n}`;
      d.projects.unshift({
        slug,
        title: "New project",
        tagline: "",
        year: "",
        role: "",
        description: [],
        highlights: [],
        tech: [],
        category: "Full-Stack",
        live: null,
        github: null,
        image: "",
        gradient: ["#E8955A", "#9C4421"],
        mockUrl: "project.app",
        featured: false,
        visible: false,
      });
    });
    setOpen(0);
  };

  return (
    <Panel
      title="Projects"
      description="Order here is the order on the site. Hidden projects stay saved but don't appear publicly."
      actions={
        <Button onClick={addProject}>
          <Plus size={16} aria-hidden /> Add project
        </Button>
      }
    >
      <ul className="space-y-3">
        {c.projects.map((p, i) => {
          const isOpen = open === i;
          return (
            <li key={i} className="rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="size-10 shrink-0 rounded-xl" style={{ background: `linear-gradient(135deg, ${p.gradient[0]}, ${p.gradient[1]})` }} aria-hidden />
                <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-[11rem] flex-1 items-center gap-2 text-left" aria-expanded={isOpen}>
                  <span className="min-w-0">
                    <span className="block truncate font-display text-[17px] font-bold text-ink">{p.title || "Untitled"}</span>
                    <span className="block truncate text-[13px] text-[#6b5b4f]">
                      {p.category}
                      {p.visible ? "" : ", hidden"}
                      {p.featured ? ", featured" : ""}
                    </span>
                  </span>
                  <ChevronDown size={18} className={cn("ml-auto shrink-0 text-ink transition-transform", isOpen && "rotate-180")} aria-hidden />
                </button>
                <div className="ml-auto flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => set((d) => void (d.projects[i].visible = !d.projects[i].visible))}
                    className={cn("grid size-9 place-items-center rounded-full ring-1 ring-ink/15", p.visible ? "text-ink" : "bg-ink/5 text-ink/50")}
                    aria-label={p.visible ? `Hide ${p.title}` : `Show ${p.title}`}
                    aria-pressed={p.visible}
                  >
                    {p.visible ? <Eye size={16} aria-hidden /> : <EyeOff size={16} aria-hidden />}
                  </button>
                  <button
                    type="button"
                    onClick={() => set((d) => void (d.projects[i].featured = !d.projects[i].featured))}
                    className={cn("grid size-9 place-items-center rounded-full ring-1 ring-ink/15", p.featured ? "bg-orange text-ink ring-orange" : "text-ink")}
                    aria-label={p.featured ? `Unfeature ${p.title}` : `Feature ${p.title}`}
                    aria-pressed={p.featured}
                  >
                    <Star size={16} aria-hidden />
                  </button>
                  <ItemControls
                    index={i}
                    length={c.projects.length}
                    name={p.title}
                    onMove={(a, b) => {
                      set((d) => void (d.projects = move(d.projects, a, b)));
                      setOpen(null);
                    }}
                    onDelete={() => {
                      set((d) => void d.projects.splice(i, 1));
                      setOpen(null);
                    }}
                  />
                </div>
              </div>
              {isOpen && (
                <div className="mt-4">
                  <ProjectEditor p={p} i={i} set={set} all={c.projects} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

// ───────────────────────── Journey ─────────────────────────
export function JourneySection({ c, set }: Props) {
  return (
    <div className="space-y-6">
      <Panel
        title="Experience"
        description="Newest first. Each entry also appears as a line in the hero's git log."
        actions={
          <Button onClick={() => set((d) => void d.experience.unshift({ role: "Web Developer", org: "Company", period: String(new Date().getFullYear()), location: "", points: [] }))}>
            <Plus size={16} aria-hidden /> Add role
          </Button>
        }
      >
        {c.experience.map((e, i) => (
          <div key={i} className="space-y-4 rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-[17px] font-bold text-ink">
                {e.role || "Role"} <span className="font-normal text-[#6b5b4f]">at {e.org || "company"}</span>
              </p>
              <ItemControls
                index={i}
                length={c.experience.length}
                name={`${e.role} at ${e.org}`}
                onMove={(a, b) => set((d) => void (d.experience = move(d.experience, a, b)))}
                onDelete={() => set((d) => void d.experience.splice(i, 1))}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Role" value={e.role} onChange={(v) => set((d) => void (d.experience[i].role = v))} />
              <TextField label="Company" value={e.org} onChange={(v) => set((d) => void (d.experience[i].org = v))} />
              <TextField label="Period" placeholder="2024 – 2025" value={e.period} onChange={(v) => set((d) => void (d.experience[i].period = v))} />
              <TextField label="Location" placeholder="Optional" value={e.location} onChange={(v) => set((d) => void (d.experience[i].location = v))} />
            </div>
            <LinesField label="What you did" value={e.points} onChange={(v) => set((d) => void (d.experience[i].points = v))} />
          </div>
        ))}
      </Panel>

      <Panel
        title="Education"
        actions={
          <Button variant="ghost" onClick={() => set((d) => void d.education.push({ degree: "", school: "", period: "", status: "" }))}>
            <Plus size={16} aria-hidden /> Add
          </Button>
        }
      >
        {c.education.map((ed, i) => (
          <div key={i} className="grid items-end gap-4 rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10 sm:grid-cols-2">
            <TextField label="Degree" value={ed.degree} onChange={(v) => set((d) => void (d.education[i].degree = v))} />
            <TextField label="School" value={ed.school} onChange={(v) => set((d) => void (d.education[i].school = v))} />
            <TextField label="Period" value={ed.period} onChange={(v) => set((d) => void (d.education[i].period = v))} />
            <div className="flex items-end gap-3">
              <TextField label="Status" placeholder="Pursuing / Completed" value={ed.status} onChange={(v) => set((d) => void (d.education[i].status = v))} className="flex-1" />
              <ItemControls
                index={i}
                length={c.education.length}
                name={ed.degree || "education"}
                onMove={(a, b) => set((d) => void (d.education = move(d.education, a, b)))}
                onDelete={() => set((d) => void d.education.splice(i, 1))}
              />
            </div>
          </div>
        ))}
      </Panel>

      <Panel title="Certifications & languages">
        <LinesField label="Certifications and achievements" value={c.certifications} onChange={(v) => set((d) => void (d.certifications = v))} />
        <TagInput label="Languages" value={c.languages} onChange={(v) => set((d) => void (d.languages = v))} />
      </Panel>
    </div>
  );
}

// ───────────────────────── Skills & services ─────────────────────────
export function SkillsSection({ c, set }: Props) {
  return (
    <div className="space-y-6">
      <Panel
        title="Toolkit"
        description="Skill groups shown in the About section."
        actions={
          <Button variant="ghost" onClick={() => set((d) => void d.skills.push({ group: "New group", icon: "code", items: [] }))}>
            <Plus size={16} aria-hidden /> Add group
          </Button>
        }
      >
        {c.skills.map((g, i) => (
          <div key={i} className="space-y-4 rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10">
            <div className="flex items-end gap-3">
              <TextField label="Group name" value={g.group} onChange={(v) => set((d) => void (d.skills[i].group = v))} className="flex-1" />
              <ItemControls
                index={i}
                length={c.skills.length}
                name={g.group}
                onMove={(a, b) => set((d) => void (d.skills = move(d.skills, a, b)))}
                onDelete={() => set((d) => void d.skills.splice(i, 1))}
              />
            </div>
            <TagInput label="Skills" value={g.items} onChange={(v) => set((d) => void (d.skills[i].items = v))} />
          </div>
        ))}
      </Panel>

      <Panel
        title="What I build"
        description="Services listed in the About section."
        actions={
          <Button variant="ghost" onClick={() => set((d) => void d.services.push({ title: "", description: "" }))}>
            <Plus size={16} aria-hidden /> Add service
          </Button>
        }
      >
        {c.services.map((s, i) => (
          <div key={i} className="space-y-4 rounded-2xl bg-white/70 p-4 ring-1 ring-ink/10">
            <div className="flex items-end gap-3">
              <TextField label="Service" value={s.title} onChange={(v) => set((d) => void (d.services[i].title = v))} className="flex-1" />
              <ItemControls
                index={i}
                length={c.services.length}
                name={s.title || "service"}
                onMove={(a, b) => set((d) => void (d.services = move(d.services, a, b)))}
                onDelete={() => set((d) => void d.services.splice(i, 1))}
              />
            </div>
            <TextArea label="Description" rows={2} value={s.description} onChange={(v) => set((d) => void (d.services[i].description = v))} />
          </div>
        ))}
      </Panel>
    </div>
  );
}

// ───────────────────────── Contact & links ─────────────────────────
export function ContactSection({ c, set }: Props) {
  const k = c.contact;
  return (
    <div className="space-y-6">
      <Panel title="Contact details" description="Used by the call, email and WhatsApp buttons.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Email" type="email" value={k.email} onChange={(v) => set((d) => void (d.contact.email = v))} />
          <TextField label="Location" value={k.location} onChange={(v) => set((d) => void (d.contact.location = v))} />
          <TextField label="Phone (as shown)" value={k.phoneDisplay} onChange={(v) => set((d) => void (d.contact.phoneDisplay = v))} />
          <TextField label="Phone for calling" hint="International format, e.g. +918287417065" value={k.phoneE164} onChange={(v) => set((d) => void (d.contact.phoneE164 = v))} />
          <TextField label="WhatsApp number" hint="Digits only with country code, e.g. 918287417065" value={k.whatsapp} onChange={(v) => set((d) => void (d.contact.whatsapp = v.replace(/\D/g, "")))} />
        </div>
        <TextArea label="WhatsApp starter message" rows={2} value={k.whatsappMessage} onChange={(v) => set((d) => void (d.contact.whatsappMessage = v))} />
      </Panel>
      <Panel title="Social links">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="GitHub" placeholder="https://github.com/username" value={c.socials.github} onChange={(v) => set((d) => void (d.socials.github = v))} />
          <TextField label="LinkedIn" placeholder="https://linkedin.com/in/username" value={c.socials.linkedin} onChange={(v) => set((d) => void (d.socials.linkedin = v))} />
        </div>
      </Panel>
    </div>
  );
}
