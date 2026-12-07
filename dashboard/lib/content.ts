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
export const getNotable = () => read<NotableContent>("notable-companies.json");
export type PersonNotes = { asOf: string; notes: Record<string, string> };
/** Short notes about individual people, keyed by lowercase email. */
export const getPersonNotes = () => read<PersonNotes>("person-notes.json");
