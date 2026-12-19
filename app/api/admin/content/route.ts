import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "@/lib/auth";
import { contentSchema } from "@/lib/content-schema";
import { StorageError, getContent, mongoHint, saveContent, storageMode } from "@/lib/store";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getContent());
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = contentSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: `${issue.path.join(" › ")}: ${issue.message}` }, { status: 400 });
  }
  const slugs = parsed.data.projects.map((p) => p.slug);
  if (new Set(slugs).size !== slugs.length) return NextResponse.json({ error: "Two projects have the same slug." }, { status: 400 });

  try {
    await saveContent(parsed.data);
  } catch (err) {
    const msg =
      err instanceof StorageError ? err.message : storageMode === "mongodb" ? `Database error: ${mongoHint(err)}` : "Could not save. Check the server logs.";
    console.error("[admin] save failed", err);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
  // Regenerate the public pages with the new content.
  revalidatePath("/", "layout");
  return NextResponse.json({ ok: true });
}
