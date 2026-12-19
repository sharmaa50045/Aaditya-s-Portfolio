import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Minimal, dependency-free admin session:
 *  • password checked against ADMIN_PASSWORD (constant-time compare)
 *  • session = signed token in an httpOnly, secure, SameSite=Lax cookie (7 days)
 */

export const COOKIE = "admin_session";
const MAX_AGE = 60 * 60 * 24 * 7;
const isProd = process.env.NODE_ENV === "production";

function secret() {
  const s = process.env.ADMIN_SECRET;
  if (s && s.length >= 16) return s;
  if (isProd) throw new Error("ADMIN_SECRET must be set (at least 16 characters).");
  return "dev-only-secret-change-me-please";
}

export function adminPassword() {
  const p = process.env.ADMIN_PASSWORD;
  if (p) return p;
  return isProd ? null : "admin"; // dev convenience only
}

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

export function safeEqual(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && timingSafeEqual(A, B);
}

export function createToken() {
  const payload = Buffer.from(JSON.stringify({ sub: "admin", exp: Date.now() + MAX_AGE * 1000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string | undefined | null) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString()) as { exp: number };
    return typeof exp === "number" && exp > Date.now();
  } catch {
    return false;
  }
}

export async function isAdmin() {
  const jar = await cookies();
  return verifyToken(jar.get(COOKIE)?.value);
}

export const cookieOptions = { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/", maxAge: MAX_AGE };
