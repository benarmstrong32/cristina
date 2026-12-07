import { readFile } from "node:fs/promises";
import path from "node:path";

// Client-specific written content (names, research, plans). Lives in data/snapshot/, which ships
// with the deployment but is never committed to git.
export type NextStepsContent = {
  asOf: string;
  /** Meta ad ids to list under "Turned off ads" on the client Ads tab. */
  turnedOffAds?: string[];
  callout?: { title: string; lead: string; listLabel?: string; points: string[] };
  highlights?: { title: string; period: string; note?: string; items: { stat: string; title: string; detail: string }[] };
  recentChanges: { title: string; detail: string; note?: string }[];
  learningPhase: { title: string; body: string[] };
  nextSteps: { title: string; detail: string }[];
};
export type NotableContent = {
  asOf: string;
  items: { company: string; lead: string; role: string; why: string; fit: string; sources: { label: string; url: string }[] }[];
};

async function read<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path.join(process.cwd(), "data", "snapshot", file), "utf8"));
  } catch {
    return null;
  }
}

export const getNextSteps = () => read<NextStepsContent>("next-steps.json");
/** Prospect research: the saved file, with anything added later in the Blob store layered on top. */
export async function getNotable(clientId = "new-velocity"): Promise<NotableContent | null> {
  const { readJson } = await import("./stars");
  const [file, extra] = await Promise.all([read<NotableContent>("notable-companies.json"), readJson<NotableContent>(`research/${clientId}.json`)]);
  if (!extra) return file;
  const norm = (x: string) => x.toLowerCase().replace(/[^a-z]/g, "");
  const added = new Set(extra.items.map((i) => norm(i.lead)));
  return { asOf: extra.asOf > (file?.asOf ?? "") ? extra.asOf : file!.asOf, items: [...extra.items, ...(file?.items ?? []).filter((i) => !added.has(norm(i.lead)))] };
}
export type PersonNotes = { asOf: string; notes: Record<string, string> };
/** Short notes about individual people, keyed by lowercase email. */
export const getPersonNotes = () => read<PersonNotes>("person-notes.json");
