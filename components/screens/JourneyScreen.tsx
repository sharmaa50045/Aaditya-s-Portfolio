"use client";

import { useContent } from "../ContentProvider";
import { Screen, ScreenHeading } from "../Screen";

/** A real chronology, so rows are led by their dates. */
function Row({ when, title, sub, children }: { when: string; title: string; sub?: string; children?: React.ReactNode }) {
  return (
    <li className="grid gap-3 border-t border-line py-8 sm:grid-cols-12 sm:gap-6">
      <p className="font-display text-2xl font-extrabold tabular-nums tracking-tight sm:col-span-3 sm:text-3xl">{when}</p>
      <div className="sm:col-span-9">
        <h3 className="font-display text-xl font-bold sm:text-2xl">{title}</h3>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
        {children}
      </div>
    </li>
  );
}

export function JourneyScreen() {
  const { experience, education, certifications, languages } = useContent();
  return (
    <Screen id="journey" label="Experience, education and certifications" tone="cream">
      <ScreenHeading title="Experience" note="Where I've worked and what I shipped there." />

      <ol>
        {experience.map((e) => (
          <Row key={e.org + e.period} when={e.period} title={e.role} sub={[e.org, e.location].filter(Boolean).join(", ")}>
            <ul className="mt-4 max-w-2xl space-y-2.5">
              {e.points.map((p) => (
                <li key={p} className="flex gap-3 text-[17px] leading-relaxed">
                  <span aria-hidden className="mt-[0.7em] h-px w-3 shrink-0 bg-fg" />
                  {p}
                </li>
              ))}
            </ul>
          </Row>
        ))}
      </ol>

      <h3 className="text-h3 mb-4 mt-20 font-extrabold">Education</h3>
      <ol>
        {education.map((ed) => (
          <Row key={ed.degree} when={ed.period} title={ed.degree} sub={`${ed.school}${ed.status ? `, ${ed.status.toLowerCase()}` : ""}`} />
        ))}
      </ol>

      <div className="mt-20 grid gap-12 sm:grid-cols-12 sm:gap-6">
        <section className="sm:col-span-8" aria-labelledby="certs-h">
          <h3 id="certs-h" className="text-h3 mb-6 font-extrabold">Certifications</h3>
          <ul>
            {certifications.map((c) => (
              <li key={c} className="border-t border-line py-4 text-lg font-semibold">{c}</li>
            ))}
          </ul>
        </section>
        <section className="sm:col-span-4" aria-labelledby="lang-h">
          <h3 id="lang-h" className="text-h3 mb-6 font-extrabold">Languages</h3>
          <p className="border-t border-line py-4 text-lg font-semibold">{languages.join(", ")}</p>
        </section>
      </div>
    </Screen>
  );
}
