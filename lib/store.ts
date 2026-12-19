import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { MongoClient, type Db } from "mongodb";
import { contentSchema, type ContactMessage, type SiteContent } from "./content-schema";
import { defaultContent } from "./default-content";

/**
 * Storage for site content + contact messages.
 *  • MONGODB_URI set  → MongoDB (production, e.g. a free MongoDB Atlas cluster)
 *  • not set (dev)     → local JSON files in ./.data so you can try the admin panel immediately
 *  • CONTENT_STORE=file → same JSON files in production (for a VPS with a persistent disk; NOT Vercel)
 *  • otherwise (prod)  → read-only defaults; saving returns a clear error
 */

const MONGO_URI = process.env.MONGODB_URI;
const DB_NAME = process.env.MONGODB_DB || "portfolio";
const DATA_DIR = path.join(process.cwd(), ".data");

// ── Mongo connection (cached across hot reloads / lambda invocations) ──
const g = globalThis as unknown as { _mongo?: Promise<MongoClient>; _mongoIndexes?: Promise<unknown> };
async function db(): Promise<Db> {
  if (!g._mongo) {
    g._mongo = new MongoClient(MONGO_URI!, { maxPoolSize: 5, serverSelectionTimeoutMS: 8000, appName: "portfolio" })
      .connect()
      .catch((err) => {
        g._mongo = undefined; // allow a retry on the next request
        throw err;
      });
  }
  const database = (await g._mongo).db(DB_NAME);
  // Indexes for the inbox (created once, idempotent).
  g._mongoIndexes ??= Promise.all([
    database.collection("messages").createIndex({ id: 1 }, { unique: true }),
    database.collection("messages").createIndex({ createdAt: -1 }),
  ]).catch((err) => {
    g._mongoIndexes = undefined;
    console.error("[store] index creation failed", err);
  });
  return database;
}

/** Plain-language hint for the most common MongoDB Atlas setup mistakes. */
export function mongoHint(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  if (/auth|Authentication failed|bad auth/i.test(msg)) return "Wrong database username or password in MONGODB_URI (check Database Access in Atlas).";
  if (/ENOTFOUND|querySrv|ECONNREFUSED/i.test(msg)) return "The cluster address in MONGODB_URI can't be reached. Copy the connection string again from Atlas → Connect → Drivers.";
  if (/timed out|Server selection|ETIMEDOUT/i.test(msg)) return "Connection timed out. In Atlas → Network Access, allow 0.0.0.0/0 so Vercel can connect.";
  if (/Invalid scheme|URI/i.test(msg)) return "MONGODB_URI isn't a valid connection string. It should start with mongodb+srv:// or mongodb://.";
  return msg.slice(0, 200);
}

export interface DbStatus {
  mode: "mongodb" | "file" | "readonly";
  ok: boolean;
  database?: string;
  hasContent?: boolean;
  messages?: number;
  error?: string;
}

/** Live check used by the admin overview. */
export async function getDbStatus(): Promise<DbStatus> {
  if (storageMode !== "mongodb") return { mode: storageMode as DbStatus["mode"], ok: storageMode === "file" };
  try {
    const d = await db();
    await d.command({ ping: 1 });
    const [content, messages] = await Promise.all([
      d.collection("content").countDocuments({ _id: "site" as never }),
      d.collection("messages").estimatedDocumentCount(),
    ]);
    return { mode: "mongodb", ok: true, database: DB_NAME, hasContent: content > 0, messages };
  } catch (err) {
    return { mode: "mongodb", ok: false, database: DB_NAME, error: mongoHint(err) };
  }
}

export const storageMode: "mongodb" | "file" | "readonly" = MONGO_URI
  ? "mongodb"
  : process.env.NODE_ENV !== "production" || process.env.CONTENT_STORE === "file"
    ? "file"
    : "readonly";

export class StorageError extends Error {}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(path.join(DATA_DIR, file), "utf8")) as T;
  } catch {
    return fallback;
  }
}
async function writeJson(file: string, data: unknown) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, file), JSON.stringify(data, null, 2));
}

// ───────── Content ─────────
export async function getContent(): Promise<SiteContent> {
  try {
    let raw: unknown = null;
    if (storageMode === "mongodb") {
      const doc = await (await db()).collection("content").findOne({ _id: "site" as never });
      if (doc) {
        const { _id, ...rest } = doc;
        void _id;
        raw = rest;
      }
    } else if (storageMode === "file") {
      raw = await readJson<unknown>("content.json", null);
    }
    if (!raw) return defaultContent;
    const parsed = contentSchema.safeParse(raw);
    return parsed.success ? parsed.data : defaultContent;
  } catch (err) {
    console.error("[store] getContent failed, using defaults:", err);
    return defaultContent;
  }
}

export async function saveContent(content: SiteContent) {
  if (storageMode === "readonly") {
    throw new StorageError("Saving is disabled: set MONGODB_URI in your environment variables to enable the admin panel.");
  }
  if (storageMode === "mongodb") {
    await (await db())
      .collection("content")
      .replaceOne({ _id: "site" as never }, { ...content, updatedAt: new Date() }, { upsert: true });
  } else {
    await writeJson("content.json", content);
  }
}

// ───────── Messages ─────────
export async function addMessage(m: Pick<ContactMessage, "name" | "email" | "message">) {
  const msg: ContactMessage = { id: randomUUID(), ...m, createdAt: new Date().toISOString(), read: false };
  if (storageMode === "mongodb") {
    await (await db()).collection("messages").insertOne({ ...msg });
  } else if (storageMode === "file") {
    const all = await readJson<ContactMessage[]>("messages.json", []);
    await writeJson("messages.json", [msg, ...all]);
  }
  return msg;
}

export async function listMessages(): Promise<ContactMessage[]> {
  if (storageMode === "mongodb") {
    const rows = await (await db()).collection("messages").find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(500).toArray();
    return rows as unknown as ContactMessage[];
  }
  if (storageMode === "file") return readJson<ContactMessage[]>("messages.json", []);
  return [];
}

export async function setMessageRead(id: string, read: boolean) {
  if (storageMode === "mongodb") return void (await (await db()).collection("messages").updateOne({ id }, { $set: { read } }));
  if (storageMode === "file") {
    const all = await readJson<ContactMessage[]>("messages.json", []);
    await writeJson("messages.json", all.map((m) => (m.id === id ? { ...m, read } : m)));
  }
}

export async function deleteMessage(id: string) {
  if (storageMode === "mongodb") return void (await (await db()).collection("messages").deleteOne({ id }));
  if (storageMode === "file") {
    const all = await readJson<ContactMessage[]>("messages.json", []);
    await writeJson("messages.json", all.filter((m) => m.id !== id));
  }
}
