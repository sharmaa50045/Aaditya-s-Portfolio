// Checks your MongoDB connection and prepares the collections.
// Usage:  npm run db:check      (reads MONGODB_URI from .env.local)
import { MongoClient } from "mongodb";
import { existsSync, readFileSync } from "node:fs";

// Load .env.local ourselves so this works on any Node version and OS (Windows included).
for (const file of [".env.local", ".env"]) {
  if (!existsSync(file)) continue;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]] !== undefined) continue;
    process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "portfolio";

if (!uri) {
  console.error("✗ MONGODB_URI is not set. Add it to .env.local (see .env.example).");
  process.exit(1);
}

const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000, appName: "portfolio-db-check" });
try {
  process.stdout.write(`Connecting to ${uri.replace(/\/\/([^:]+):[^@]+@/, "//$1:****@")} … `);
  await client.connect();
  const db = client.db(dbName);
  await db.command({ ping: 1 });
  console.log("connected ✓");

  await db.collection("messages").createIndex({ id: 1 }, { unique: true });
  await db.collection("messages").createIndex({ createdAt: -1 });
  console.log(`✓ Database "${dbName}" ready (indexes on messages created)`);

  const hasContent = await db.collection("content").countDocuments({ _id: "site" });
  const messages = await db.collection("messages").estimatedDocumentCount();
  console.log(hasContent ? "✓ Site content found in the database" : "• No site content yet: sign in at /admin and press Save changes once");
  console.log(`• ${messages} contact message(s) stored`);
} catch (err) {
  console.log("failed ✗");
  const msg = String(err?.message ?? err);
  console.error("\n" + msg);
  if (/auth/i.test(msg)) console.error("\nHint: username/password in MONGODB_URI is wrong (Atlas → Database Access).");
  else if (/ENOTFOUND|querySrv/i.test(msg)) console.error("\nHint: cluster address is wrong. Copy the string again from Atlas → Connect → Drivers.");
  else if (/timed out|Server selection/i.test(msg)) console.error("\nHint: allow your IP (or 0.0.0.0/0 for Vercel) in Atlas → Network Access.");
  process.exitCode = 1;
} finally {
  await client.close();
}
