import { z } from "zod";

/**
 * The full, editable site content. Validated on every save from the admin panel
 * and on every read from storage, so the public site can never receive broken data.
 */

const str = (max = 300) => z.string().trim().max(max);
const url = z.string().trim().max(500); // allows "#", "/path", "https://..."

export const projectSchema = z.object({
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers and dashes"),
  title: str(120).min(1, "Title is required"),
  tagline: str(200),
  year: str(20).optional().default(""),
  role: str(80).optional().default(""),
  description: z.array(str(1500)).max(10),
  highlights: z.array(str(240)).max(12),
  tech: z.array(str(40)).max(20),
  category: z.enum(["Full-Stack", "Frontend", "Backend"]),
  live: url.nullable(),
  github: url.nullable(),
  image: url.optional().default(""),
  gradient: z.tuple([z.string().regex(/^#[0-9a-fA-F]{6}$/), z.string().regex(/^#[0-9a-fA-F]{6}$/)]),
  mockUrl: str(60),
  featured: z.boolean().default(false),
  visible: z.boolean().default(true),
});

export const experienceSchema = z.object({
  role: str(100).min(1),
  org: str(120).min(1),
  period: str(40),
  location: str(80).optional().default(""),
  points: z.array(str(400)).max(10),
});

export const contentSchema = z.object({
  profile: z.object({
    name: str(80).min(1),
    initials: str(3).min(1),
    title: str(100),
    location: str(80),
    timezone: str(60).default("Asia/Kolkata"),
    headline: str(200),
    intro: str(400),
    rotatingRoles: z.array(str(40)).max(8),
    resumeUrl: url,
    openToWork: z.boolean(),
    availability: str(80),
  }),
  about: z.object({
    statement: str(600),
    summary: str(1200),
    stats: z
      .array(z.object({ value: z.number().nullable(), suffix: str(4).default(""), text: str(12).default(""), label: str(60) }))
      .max(6),
  }),
  services: z.array(z.object({ title: str(60), description: str(240) })).max(8),
  skills: z
    .array(z.object({ group: str(40), icon: z.enum(["code", "monitor", "server", "database", "wrench"]), items: z.array(str(40)).max(24) }))
    .max(10),
  projects: z.array(projectSchema).max(40),
  experience: z.array(experienceSchema).max(20),
  education: z.array(z.object({ degree: str(120), school: str(120), period: str(40), status: str(40) })).max(6),
  certifications: z.array(str(120)).max(20),
  languages: z.array(str(40)).max(10),
  contact: z.object({
    email: z.string().trim().email(),
    phoneDisplay: str(30),
    phoneE164: str(20),
    whatsapp: str(20),
    whatsappMessage: str(200),
    location: str(80),
  }),
  socials: z.object({ github: url, linkedin: url }),
  seo: z.object({ description: str(300) }),
  footerText: str(120),
});

export type SiteContent = z.infer<typeof contentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ExperienceItem = z.infer<typeof experienceSchema>;

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}
