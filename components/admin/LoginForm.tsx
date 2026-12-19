"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export function LoginForm({ devHint }: { devHint: boolean }) {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
    if (res.ok) {
      window.location.href = "/admin";
      return;
    }
    const json = (await res.json().catch(() => ({}))) as { error?: string };
    setError(json.error ?? "Couldn't sign in.");
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <label htmlFor="pw" className="mb-1.5 block text-[14px] font-semibold">
          Password
        </label>
        <div className="relative">
          <input
            id="pw"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            autoFocus
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!error}
            aria-describedby={error ? "pw-err" : devHint ? "pw-hint" : undefined}
            className="w-full rounded-2xl bg-white/[0.06] py-3.5 pl-4 pr-12 text-[16px] text-sand ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-orange"
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-sand/70 hover:text-sand"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
          </button>
        </div>
        {error && (
          <p id="pw-err" className="mt-2 text-[14px] font-medium text-[#ff9b85]" role="alert">
            {error}
          </p>
        )}
        {devHint && !error && (
          <p id="pw-hint" className="mt-2 text-[13px] text-sand/55">
            Development mode: the password is “admin” until you set ADMIN_PASSWORD.
          </p>
        )}
      </div>
      <button type="submit" disabled={busy || !password} className="h-13 w-full rounded-full bg-orange py-3.5 font-display text-[16px] font-bold text-ink transition active:scale-[0.98] disabled:opacity-60">
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
