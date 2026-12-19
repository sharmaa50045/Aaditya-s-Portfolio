import { redirect } from "next/navigation";
import { AdminApp } from "@/components/admin/AdminApp";
import { isAdmin } from "@/lib/auth";
import { getContent, getDbStatus, listMessages } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [content, messages, dbStatus] = await Promise.all([getContent(), listMessages().catch(() => []), getDbStatus()]);
  return <AdminApp initialContent={content} initialMessages={messages} dbStatus={dbStatus} />;
}
