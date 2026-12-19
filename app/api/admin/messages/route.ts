import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteMessage, listMessages, setMessageRead } from "@/lib/store";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await listMessages());
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, read } = (await req.json().catch(() => ({}))) as { id?: string; read?: boolean };
  if (!id || typeof read !== "boolean") return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  await setMessageRead(id, read);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteMessage(id);
  return NextResponse.json({ ok: true });
}
