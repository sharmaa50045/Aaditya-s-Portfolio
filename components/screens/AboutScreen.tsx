"use client";

import { ArrowUpRight } from "lucide-react";
import { useContent } from "../ContentProvider";
import { Screen, ScreenHeading } from "../Screen";

export function AboutScreen() {
  const { about, services, skills, profile } = useContent();

  return (
    <Screen id="about" label="About and skills" tone="cream">
      <ScreenHeading title="About" note={`Based in ${profile.location}. Working across the full MERN stack.`} />

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <p className="text-lede font-display font-semibold lg:col-span-7">{about.statement}</p>
        <div className="lg:col-span-5">
          <p className="text-[17px] leading-relaxed text-muted">{about.summary}</p>
          <a href={profile.resumeUrl} download className="link-underline mt-6 inline-flex items-center gap-1.5 pb-0.5 font-semibold">
            Download the full resume <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden />
          </a>
        </div>
      </div>

      {/* Numbers: a quiet row with hairline separators instead of boxes */}
      <dl className="mt-16 grid grid-cols-2 border-y border-line lg:grid-cols-4">
        {about.stats.map((s, i) => (
          <div
            key={s.label}
            className={`flex flex-col-reverse justify-end py-7 pr-4 ${i % 2 === 1 ? "border-l border-line pl-5 lg:pl-8" : ""} ${i >= 2 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l lg:pl-8" : ""}`}
          >
            <dt className="mt-2 text-[15px] text-muted">{s.label}</dt>
            <dd className="font-display text-5xl font-extrabold tracking-tight tabular-nums sm:text-6xl">
              {s.value !== null ? `${s.value}${s.suffix}` : s.text}
            </dd>
          </div>
        ))}
      </dl>

      {services.length > 0 && (
        <section className="mt-24" aria-labelledby="services-h">
          <h3 id="services-h" className="text-h3 mb-8 font-extrabold">What I build</h3>
          <ul className="grid gap-x-12 sm:grid-cols-2">
            {services.map((s) => (
              <li key={s.title} className="border-t border-line py-7">
                <h4 className="font-display text-xl font-bold">{s.title}</h4>
                <p className="mt-2 max-w-md text-muted">{s.description}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-20" aria-labelledby="skills-h">
        <h3 id="skills-h" className="text-h3 mb-8 font-extrabold">Toolkit</h3>
        <dl>
          {skills.map((g) => (
            <div key={g.group} className="grid gap-2 border-t border-line py-6 sm:grid-cols-12 sm:gap-6">
              <dt className="font-semibold text-muted sm:col-span-3">{g.group}</dt>
              <dd className="font-display text-xl font-semibold leading-snug sm:col-span-9 sm:text-2xl">
                {g.items.join(", ")}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </Screen>
  );
}
