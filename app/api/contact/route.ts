import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/contact-schema";
import { addMessage, storageMode } from "@/lib/store";

/**
 * POST /api/contact
 * Validates with the shared zod schema, stores the message for the admin inbox, then emails it via Resend's REST API
 * (plain fetch — no SDK dependency). Env: RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL.
 */

// Best-effort in-memory rate limit (per server instance): 5 messages / 10 min / IP.
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60 * 1000;
const LIMIT = 5;

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW);
  if (recent.length >= LIMIT) {
    return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input." }, { status: 400 });
  }
  const { name, email, message, company } = parsed.data;

  // Honeypot filled → silently pretend success.
  if (company) return NextResponse.json({ ok: true });

  // Save to the admin inbox (MongoDB / local file). Email is sent too when Resend is configured.
  let stored = false;
  try {
    await addMessage({ name, email, message });
    stored = storageMode !== "readonly";
  } catch (err) {
    console.error("[contact] could not store message", err);
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL ?? "Portfolio <onboarding@resend.dev>";

  if (!apiKey || !to) {
    if (stored) {
      recent.push(now);
      hits.set(ip, recent);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Email service is not configured yet. Please email me directly." }, { status: 500 });
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `New portfolio message from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
      html: `<p><strong>Name:</strong> ${escape(name)}<br/><strong>Email:</strong> ${escape(email)}</p><p style="white-space:pre-wrap">${escape(message)}</p>`,
    }),
  });

  if (!res.ok) {
    console.error("[contact] Resend error", res.status, await res.text().catch(() => ""));
    if (stored) return NextResponse.json({ ok: true }); // still in the admin inbox
    return NextResponse.json({ error: "Could not send right now. Please try email or WhatsApp." }, { status: 502 });
  }

  recent.push(now);
  hits.set(ip, recent);
  return NextResponse.json({ ok: true });
}
