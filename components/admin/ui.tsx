"use client";

/** Small form kit for the admin panel. Every control has a real <label> and visible focus. */

import { ArrowDown, ArrowUp, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export const inputCls =
  "w-full rounded-xl bg-white px-3.5 py-2.5 text-[15px] text-ink ring-1 ring-ink/15 outline-none transition-shadow placeholder:text-ink/35 focus:ring-2 focus:ring-orange";

export function Field({
  label,
  hint,
  children,
  className,
  htmlFor,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  className?: string;
  htmlFor?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-[14px] font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[13px] leading-snug text-[#6b5b4f]">{hint}</p>}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  className,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  className?: string;
  type?: string;
  placeholder?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} className={className} htmlFor={id}>
      <input id={id} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </Field>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  hint,
  rows = 3,
  className,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  rows?: number;
  className?: string;
}) {
  const id = useId();
  return (
    <Field label={label} hint={hint} className={className} htmlFor={id}>
      <textarea id={id} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "resize-y leading-relaxed")} />
    </Field>
  );
}

/**
 * Edits a string[] as text: one item per line (or per paragraph with `paragraphs`).
 * Keeps its own raw text so typing blank lines doesn't jump the cursor.
 */
export function LinesField({
  label,
  value,
  onChange,
  hint,
  rows = 4,
  paragraphs = false,
  className,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  hint?: string;
  rows?: number;
  paragraphs?: boolean;
  className?: string;
}) {
  const id = useId();
  const sep = paragraphs ? "\n\n" : "\n";
  const parse = (t: string) => (paragraphs ? t.split(/\n\s*\n/) : t.split("\n")).map((s) => s.trim()).filter(Boolean);
  const [raw, setRaw] = useState(value.join(sep));
  const last = useRef(value);
  useEffect(() => {
    // Re-sync only when the array changed from outside (e.g. Discard changes).
    if (JSON.stringify(value) !== JSON.stringify(parse(raw)) && value !== last.current) setRaw(value.join(sep));
    last.current = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <Field label={label} hint={hint ?? (paragraphs ? "Leave a blank line between paragraphs." : "One per line.")} className={className} htmlFor={id}>
      <textarea
        id={id}
        rows={rows}
        value={raw}
        onChange={(e) => {
          setRaw(e.target.value);
          const next = parse(e.target.value);
          last.current = next;
          onChange(next);
        }}
        className={cn(inputCls, "resize-y leading-relaxed")}
      />
    </Field>
  );
}

/** Chips with an input: Enter or comma adds, Backspace on empty removes the last one. */
export function TagInput({
  label,
  value,
  onChange,
  hint,
  placeholder = "Type and press Enter",
  className,
}: {
  label: string;
  value: string[];
  onChange: (v: string[]) => void;
  hint?: string;
  placeholder?: string;
  className?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState("");
  const add = (t: string) => {
    const v = t.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setDraft("");
  };
  return (
    <Field label={label} hint={hint} className={className} htmlFor={id}>
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-white p-2 ring-1 ring-ink/15 focus-within:ring-2 focus-within:ring-orange">
        {value.map((t, i) => (
          <span key={t + i} className="inline-flex items-center gap-1 rounded-lg bg-cream py-1 pl-2.5 pr-1 text-[14px] font-medium text-ink">
            {t}
            <button
              type="button"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="grid size-6 place-items-center rounded-md hover:bg-ink/10"
              aria-label={`Remove ${t}`}
            >
              <X size={13} strokeWidth={2.4} aria-hidden />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={value.length ? "" : placeholder}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) add(v.slice(0, -1));
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => draft && add(draft)}
          className="min-w-[8rem] flex-1 bg-transparent px-1.5 py-1 text-[15px] text-ink outline-none placeholder:text-ink/35"
        />
      </div>
    </Field>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-[15px] font-semibold text-ink">
          {label}
        </label>
        {hint && <p className="mt-0.5 text-[13px] text-[#6b5b4f]">{hint}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", checked ? "bg-orange" : "bg-ink/20")}
      >
        <span className={cn("absolute top-1 size-5 rounded-full bg-white shadow transition-[left]", checked ? "left-6" : "left-1")} />
      </button>
    </div>
  );
}

export function Panel({ title, description, children, actions }: { title: string; description?: string; children: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <section className="rounded-[20px] bg-sand p-5 ring-1 ring-ink/10 sm:p-7">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-extrabold text-ink">{title}</h2>
          {description && <p className="mt-1 max-w-xl text-[14px] text-[#6b5b4f]">{description}</p>}
        </div>
        {actions}
      </div>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "dark" | "ghost" | "danger" }) {
  const styles = {
    primary: "bg-orange text-ink hover:brightness-105",
    dark: "bg-ink text-sand hover:bg-ink/90",
    ghost: "text-ink ring-1 ring-ink/15 hover:bg-ink/5",
    danger: "text-[#a1301f] ring-1 ring-[#a1301f]/30 hover:bg-[#a1301f]/10",
  }[variant];
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[14px] font-bold transition active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
        styles,
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Move up / move down / delete controls for list items. */
export function ItemControls({
  index,
  length,
  onMove,
  onDelete,
  name,
}: {
  index: number;
  length: number;
  onMove: (from: number, to: number) => void;
  onDelete: () => void;
  name: string;
}) {
  const btn = "grid size-9 place-items-center rounded-full text-ink ring-1 ring-ink/15 hover:bg-ink/5 disabled:opacity-30";
  return (
    <div className="flex shrink-0 gap-1.5">
      <button type="button" className={btn} disabled={index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${name} up`}>
        <ArrowUp size={16} aria-hidden />
      </button>
      <button type="button" className={btn} disabled={index === length - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${name} down`}>
        <ArrowDown size={16} aria-hidden />
      </button>
      <button
        type="button"
        className={cn(btn, "text-[#a1301f] hover:bg-[#a1301f]/10")}
        onClick={() => {
          if (window.confirm(`Delete "${name}"? You can still discard this before saving.`)) onDelete();
        }}
        aria-label={`Delete ${name}`}
      >
        <Trash2 size={16} aria-hidden />
      </button>
    </div>
  );
}

export function move<T>(arr: T[], from: number, to: number) {
  const next = [...arr];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
