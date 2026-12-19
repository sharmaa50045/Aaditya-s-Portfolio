"use client";

/** Contact form: react-hook-form + zod (shared schema with the API route), toasts via sonner. */

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { contactSchema, type ContactInput } from "@/lib/contact-schema";
import { haptic } from "@/lib/utils";

const field =
  "w-full rounded-2xl bg-card px-4 py-3.5 text-[16px] ring-1 ring-line outline-none transition-shadow placeholder:text-muted/70 focus:ring-2 focus:ring-accent aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-400";

export function ContactForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", message: "", company: "" },
  });

  const onSubmit = async (data: ContactInput) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Something went wrong");
      haptic(12);
      toast.success("Message sent! I'll get back to you soon.");
      reset();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send your message. Please try email instead.");
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-1.5 block text-sm font-semibold">Name</label>
          <input id="cf-name" autoComplete="name" placeholder="Your name" className={field}
            aria-invalid={!!errors.name} aria-describedby={errors.name ? "cf-name-err" : undefined} {...register("name")} />
          {errors.name && <p id="cf-name-err" className="mt-1.5 text-sm font-medium text-red-300">{errors.name.message}</p>}
        </div>
        <div>
          <label htmlFor="cf-email" className="mb-1.5 block text-sm font-semibold">Email</label>
          <input id="cf-email" type="email" inputMode="email" autoComplete="email" placeholder="you@company.com" className={field}
            aria-invalid={!!errors.email} aria-describedby={errors.email ? "cf-email-err" : undefined} {...register("email")} />
          {errors.email && <p id="cf-email-err" className="mt-1.5 text-sm font-medium text-red-300">{errors.email.message}</p>}
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1.5 block text-sm font-semibold">Message</label>
        <textarea id="cf-message" rows={5} placeholder="Tell me about your project…" className={`${field} resize-y`}
          aria-invalid={!!errors.message} aria-describedby={errors.message ? "cf-message-err" : undefined} {...register("message")} />
        {errors.message && <p id="cf-message-err" className="mt-1.5 text-sm font-medium text-red-300">{errors.message.message}</p>}
      </div>
      {/* Honeypot — hidden from people and screen readers */}
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden className="absolute left-[-9999px] h-0 w-0 opacity-0" {...register("company")} />

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-orange px-7 font-display text-[16px] font-bold text-ink transition-transform active:scale-[0.97] disabled:opacity-70 sm:w-auto"
      >
        {isSubmitting ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Send size={18} strokeWidth={2.2} aria-hidden />}
        {isSubmitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
