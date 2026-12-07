import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getClient } from "@/config/clients";
import { COOKIE, readSession } from "@/lib/session";
import { getSnapshot } from "@/lib/data";
import { getNotable } from "@/lib/content";
import { starState } from "@/lib/stars";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

// Starred people who don't have a research card yet. Team login only.
export async function GET(req: Request) {
  const clientId = new URL(req.url).searchParams.get("clientId") ?? "new-velocity";
  const client = getClient(clientId);
  const session = await readSession((await cookies()).get(COOKIE)?.value);
  if (!client || session?.role !== "team") {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  const { snap } = await getSnapshot(client);
  if (!snap) return NextResponse.json({ error: "No data yet." }, { status: 503 });
  const notable = await getNotable(clientId);
  const researched = new Set((notable?.items ?? []).map((i) => norm(i.lead)));
  const stars = await starState(clientId, snap.people, (notable?.items ?? []).map((i) => i.lead), true);
  const on = new Set(stars.starred);
  const pending = snap.people.filter((p) => on.has(stars.ids[p.person]) && !researched.has(norm(p.name))).map((p) => ({
    name: p.name, first_date: p.first_date, email: p.email, phone: p.phone, company: p.company, role: p.role, team_size: p.team_size,
    challenge: p.challenge, notes: p.notes, funnel_a: p.funnel_a, funnel_b: p.funnel_b, call: p.call, ad_name: p.ad_name,
  }));
  return NextResponse.json({ pending, researched: notable?.items.map((i) => i.lead) ?? [] }, { headers: { "Cache-Control": "no-store" } });
}
