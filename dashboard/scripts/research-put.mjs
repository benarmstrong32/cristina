// Adds or replaces prospect research cards in the private Blob store.
//   BLOB_READ_WRITE_TOKEN=... node scripts/research-put.mjs <clientId> <items.json>
// items.json: [{ company, lead, role, why, fit, sources: [{label, url}] }]
import { readFile } from "node:fs/promises";
import { get, put } from "@vercel/blob";

const [clientId, file] = process.argv.slice(2);
if (!clientId || !file) { console.error("usage: research-put.mjs <clientId> <items.json>"); process.exit(1); }
const add = JSON.parse(await readFile(file, "utf8"));
const path = `research/${clientId}.json`;
const cur = await get(path, { access: "private", useCache: false }).catch(() => null);
const saved = cur?.stream ? JSON.parse(await new Response(cur.stream).text()) : { asOf: "", items: [] };
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, "");
const names = new Set(add.map((i) => norm(i.lead)));
const next = { asOf: new Date().toISOString().slice(0, 10), items: [...add, ...saved.items.filter((i) => !names.has(norm(i.lead)))] };
await put(path, JSON.stringify(next), { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
console.log(`Saved ${add.length} card(s); ${next.items.length} in the store.`);
