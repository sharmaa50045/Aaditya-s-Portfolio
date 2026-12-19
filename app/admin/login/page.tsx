import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdmin } from "@/lib/auth";
import { getContent } from "@/lib/store";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  const { profile } = await getContent();
  const devHint = process.env.NODE_ENV !== "production" && !process.env.ADMIN_PASSWORD;
  return (
    <main className="grid min-h-svh place-items-center bg-[#140e0b] px-5 py-12 text-sand">
      <div className="w-full max-w-sm">
        <span className="grid size-14 place-items-center rounded-2xl bg-orange font-display text-xl font-extrabold text-ink">{profile.initials}</span>
        <h1 className="mt-8 font-display text-3xl font-extrabold tracking-tight">Sign in to edit your site</h1>
        <p className="mb-8 mt-2 text-sand/65">Update projects, experience and contact details, and read your messages.</p>
        <LoginForm devHint={devHint} />
        <a href="/" className="mt-8 inline-block text-[14px] text-sand/60 underline-offset-4 hover:text-sand hover:underline">
          Back to the site
        </a>
      </div>
    </main>
  );
}
