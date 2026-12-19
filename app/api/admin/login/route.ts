import { NextResponse } from "next/server";
import { COOKIE, adminPassword, cookieOptions, createToken, safeEqual } from "@/lib/auth";

// Slow down brute force: 8 attempts / 15 min / IP (per server instance).
const attempts = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const now = Date.now();
  const recent = (attempts.get(ip) ?? []).filter((t) => now - t < 15 * 60 * 1000);
  if (recent.length >= 8) return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });

  const expected = adminPassword();
  if (!expected) return NextResponse.json({ error: "ADMIN_PASSWORD is not set on the server." }, { status: 500 });

  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (typeof password !== "string" || !safeEqual(password, expected)) {
    attempts.set(ip, [...recent, now]);
    await new Promise((r) => setTimeout(r, 400));
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createToken(), cookieOptions);
  return res;
}
