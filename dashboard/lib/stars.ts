// Starred people ("highly qualified prospects"), stored in Vercel Blob so the
// whole team shares them. Only an opaque hash of each person is stored.
import { createHash } from "node:crypto";
import { list, put } from "@vercel/blob";

const file = (clientId: string) => `stars/${clientId}.json`;

/** Opaque, stable id for a person (no name or email leaves the server). */
export function starId(clientId: string, personKey: string) {
  return createHash("sha256").update(`${clientId}:${personKey}`).digest("hex").slice(0, 24);
}

/** The saved star ids, or null if nothing has been saved yet (use the default list). */
export async function getStars(clientId: string): Promise<string[] | null> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null;
  try {
    const { blobs } = await list({ prefix: file(clientId), limit: 1 });
    const b = blobs.find((x) => x.pathname === file(clientId));
    if (!b) return null;
    const res = await fetch(`${b.url}?v=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return null;
    const ids = await res.json();
    return Array.isArray(ids) ? ids.filter((x) => typeof x === "string") : null;
  } catch {
    return null;
  }
}

export async function saveStars(clientId: string, ids: string[]) {
  await put(file(clientId), JSON.stringify([...new Set(ids)]), {
    access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json", cacheControlMaxAge: 60,
  });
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
