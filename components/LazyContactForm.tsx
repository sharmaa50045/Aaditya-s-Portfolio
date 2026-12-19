"use client";

/**
 * Mounts the contact form (react-hook-form + zod + toasts) only when it is about to scroll into
 * view, keeping ~40 KB of JS off the critical path. A same-size skeleton prevents layout shift.
 */

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function FormSkeleton() {
  const bar = "rounded-2xl bg-card ring-1 ring-line";
  return (
    <div aria-hidden className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><div className="mb-1.5 h-5 w-12 rounded bg-line" /><div className={`h-[54px] ${bar}`} /></div>
        <div><div className="mb-1.5 h-5 w-12 rounded bg-line" /><div className={`h-[54px] ${bar}`} /></div>
      </div>
      <div><div className="mb-1.5 h-5 w-16 rounded bg-line" /><div className={`h-[158px] ${bar}`} /></div>
      <div className="h-14 w-full rounded-full bg-orange/80 sm:w-48" />
    </div>
  );
}

const ContactForm = dynamic(() => import("./ContactForm").then((m) => m.ContactForm), {
  ssr: false,
  loading: FormSkeleton,
});

export function LazyContactForm() {
  const ref = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{show ? <ContactForm /> : <FormSkeleton />}</div>;
}
