// Starred people ("highly qualified prospects"), stored in Vercel Blob so the
// whole team shares them. Only an opaque hash of each person is stored.
import { createHash } from "node:crypto";
import { get, put } from "@vercel/blob";

const file = (clientId: string) => `stars/${clientId}.json`;

/** Opaque, stable id for a person (no name or email leaves the server). */
export function starId(clientId: string, personKey: string) {
  return createHash("sha256").update(`${clientId}:${personKey}`).digest("hex").slice(0, 24);
}

/** Read a private JSON file from the Blob store (null if missing or not configured). */
export async function readJson<T>(pathname: string): Promise<T | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const r = await get(pathname, { access: "private", useCache: false });
    if (!r || !r.stream) return null;
    return JSON.parse(await new Response(r.stream).text()) as T;
  } catch {
    return null;
  }
}

export async function writeJson(pathname: string, value: unknown) {
  await put(pathname, JSON.stringify(value), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
}

/** The saved star ids, or null if nothing has been saved yet (use the default list). */
export async function getStars(clientId: string): Promise<string[] | null> {
  const ids = await readJson<unknown>(file(clientId));
  return Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string") : null;
}

export async function saveStars(clientId: string, ids: string[]) {
  await writeJson(file(clientId), [...new Set(ids)]);
}

export type StarState = { clientId: string; ids: Record<string, string>; starred: string[]; canStar: boolean };

/** Star ids for every person, which are starred, and whether this login can change them. */
export async function starState(clientId: string, people: { person: string; name: string }[], defaultNames: string[], canStar: boolean): Promise<StarState> {
  const ids = Object.fromEntries(people.map((p) => [p.person, starId(clientId, p.person)]));
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const defaults = new Set(defaultNames.map(norm));
  const saved = await getStars(clientId);
  const starred = saved ?? people.filter((p) => defaults.has(norm(p.name))).map((p) => ids[p.person]);
  return { clientId, ids, starred, canStar };
}
