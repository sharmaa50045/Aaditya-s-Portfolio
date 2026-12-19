"use client";

import { Mail, Phone } from "lucide-react";
import { useContent } from "../ContentProvider";
import { LazyContactForm } from "../LazyContactForm";
import { LocalTime } from "../LocalTime";
import { Screen } from "../Screen";
import { GithubIcon, LinkedinIcon, WhatsappIcon } from "../ui/BrandIcons";

export function ContactScreen() {
  const { contact, socials, footerText, profile } = useContent();
  const wa = `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(contact.whatsappMessage)}`;
  const base = "inline-flex h-14 items-center gap-2.5 rounded-full px-6 font-display text-[16px] font-bold transition-transform active:scale-95";
  const btn = `${base} bg-ink text-sand`;

  return (
    <Screen id="contact" label="Contact" tone="accent">
      <h2 className="text-display max-w-[12ch] font-extrabold">Have a project in mind?</h2>

      <a
        href={`mailto:${contact.email}`}
        className="link-underline mt-8 inline-block max-w-full break-words pb-1 font-display text-[clamp(1.35rem,3.4vw+0.5rem,3.25rem)] font-bold tracking-tight"
      >
        {contact.email}
      </a>

      <div className="mt-8 flex flex-wrap gap-3">
        <a href={`tel:${contact.phoneE164}`} className={btn}>
          <Phone size={19} strokeWidth={2.2} aria-hidden /> Call {contact.phoneDisplay}
        </a>
        <a href={wa} target="_blank" rel="noopener noreferrer" className={btn}>
          <WhatsappIcon size={19} /> WhatsApp
        </a>
        <a href={`mailto:${contact.email}`} className={`${base} text-ink ring-2 ring-ink`}>
          <Mail size={19} strokeWidth={2.2} aria-hidden /> Email
        </a>
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-12">
        <div className="tone-dark rounded-[28px] bg-bg p-6 text-fg shadow-float sm:p-9 lg:col-span-8">
          <h3 className="mb-2 font-display text-2xl font-extrabold">Send a message</h3>
          <p className="mb-7 text-muted">It goes straight to my inbox. I usually reply within a day.</p>
          <LazyContactForm />
        </div>
        <div className="flex flex-col justify-between gap-8 lg:col-span-4">
          <dl className="space-y-6 text-[17px]">
            <div>
              <dt className="text-muted">Location</dt>
              <dd className="font-semibold">{contact.location}</dd>
            </div>
            <div>
              <dt className="text-muted">Local time</dt>
              <dd className="font-semibold">
                <LocalTime timeZone={profile.timezone} className="tabular-nums" />
              </dd>
            </div>
            <div>
              <dt className="text-muted">Elsewhere</dt>
              <dd className="mt-2 flex gap-3">
                <a href={socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="grid size-12 place-items-center rounded-full ring-2 ring-ink transition-colors hover:bg-ink hover:text-orange">
                  <GithubIcon size={20} />
                </a>
                <a href={socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="grid size-12 place-items-center rounded-full ring-2 ring-ink transition-colors hover:bg-ink hover:text-orange">
                  <LinkedinIcon size={20} />
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <footer className="mt-20 flex flex-col gap-2 border-t border-line pt-8 text-[15px] text-muted sm:flex-row sm:justify-between">
        <p>{footerText}</p>
        <p>
          © {new Date().getFullYear()} {profile.name}
        </p>
      </footer>
    </Screen>
  );
}
