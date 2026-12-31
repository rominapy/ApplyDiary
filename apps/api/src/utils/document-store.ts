import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import "./env.js";

const { SUPABASE_URL, SUPABASE_SECRET_KEY, NODE_ENV } = process.env;
const remote = SUPABASE_URL && SUPABASE_SECRET_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    })
  : null;
if (!remote && (NODE_ENV === "production" || SUPABASE_URL || SUPABASE_SECRET_KEY)) {
  throw new Error("Configure both SUPABASE_URL and SUPABASE_SECRET_KEY for private uploads");
}
const bucket = "resumes";
const localDir = path.resolve(process.env.UPLOADS_DIR || "uploads");
const files = remote?.storage.from(bucket);

export async function verifyStorage() {
  if (!remote) return;
  const { data, error } = await remote.storage.getBucket(bucket);
  if (error || data?.public !== false) throw new Error("A private Supabase bucket named resumes is required");
}

function ownedKey(userId: string, key: string) {
  if (!key.startsWith(userId + "/") || !/^[a-f0-9-]+\/[a-f0-9-]+$/i.test(key)) {
    throw new Error("Invalid document key");
  }
  return key;
}

export async function storeFile(userId: string, bytes: Buffer) {
  const name = randomUUID();
  if (!files) {
    await mkdir(localDir, { recursive: true });
    await writeFile(path.join(localDir, name), bytes, { flag: "wx", mode: 0o600 });
    return "/uploads/" + name;
  }
  const key = ownedKey(userId, userId + "/" + name);
  const { error } = await files.upload(key, bytes, { contentType: "application/octet-stream" });
  if (error) throw error;
  return key;
}

export async function readDocument(userId: string, key: string) {
  if (!files) return readFile(path.join(localDir, path.basename(key)));
  const { data, error } = await files.download(ownedKey(userId, key));
  if (error) throw error;
  return Buffer.from(await data.arrayBuffer());
}

export async function removeDocument(userId: string, key: string) {
  if (!files) return rm(path.join(localDir, path.basename(key)), { force: true });
  const { error } = await files.remove([ownedKey(userId, key)]);
  if (error) throw error;
}
