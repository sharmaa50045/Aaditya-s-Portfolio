import Image from "next/image";
import type { Project } from "@/lib/content-schema";

/**
 * Illustrated browser mockup used as the project "image" (no screenshots needed).
 * To use a real screenshot instead, replace this with <Image src=... /> from next/image.
 */
export function ProjectMockup({ project, large = false }: { project: Project; large?: boolean }) {
  const [a, b] = project.gradient;
  // A real screenshot (set in the admin panel) replaces the illustration.
  if (project.image) {
    return (
      <div className={`relative aspect-[16/10] overflow-hidden ${large ? "rounded-[22px]" : "rounded-[18px]"}`} style={{ background: a }}>
        <Image src={project.image} alt="" fill sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />
      </div>
    );
  }
  return (
    <div
      className={`relative overflow-hidden ${large ? "rounded-[24px] p-6 sm:p-10" : "rounded-[20px] p-5"}`}
      style={{ background: `linear-gradient(135deg, ${a}, ${b})` }}
      aria-hidden
    >
      <div className="absolute -right-10 -top-10 size-40 rounded-full bg-white/15 blur-2xl" />
      <div className="relative overflow-hidden rounded-xl bg-[#FBF7F1] shadow-[0_20px_40px_-12px_rgba(0,0,0,0.45)]">
        <div className="flex items-center gap-1.5 border-b border-black/5 px-3 py-2">
          <span className="size-2 rounded-full bg-[#E8955A]" />
          <span className="size-2 rounded-full bg-black/15" />
          <span className="size-2 rounded-full bg-black/15" />
          <span className="ml-2 truncate rounded-md bg-black/5 px-2 py-0.5 text-[10px] text-black/70">{project.mockUrl}</span>
        </div>
        <div className={`grid grid-cols-3 gap-2 p-3 ${large ? "sm:gap-3 sm:p-5" : ""}`}>
          <div className="col-span-3 flex items-center justify-between">
            <span className="h-2.5 w-16 rounded-full" style={{ background: a }} />
            <span className="h-2 w-24 rounded-full bg-black/10" />
          </div>
          <div className="col-span-2 rounded-lg p-3" style={{ background: `${a}22` }}>
            <span className="block h-3 w-3/4 rounded-full bg-black/70" />
            <span className="mt-1.5 block h-3 w-1/2 rounded-full bg-black/70" />
            <span className="mt-3 block h-5 w-16 rounded-full" style={{ background: b }} />
          </div>
          <div className="rounded-lg" style={{ background: `linear-gradient(160deg, ${a}, ${b})` }} />
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-lg bg-black/[0.04] p-2">
              <div className="aspect-[4/3] rounded-md" style={{ background: i === 1 ? `${b}33` : `${a}33` }} />
              <span className="mt-1.5 block h-1.5 w-3/4 rounded-full bg-black/15" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
