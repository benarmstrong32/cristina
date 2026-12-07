import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getClient } from "@/config/clients";
import { COOKIE, readSession } from "@/lib/session";
import { getStars, saveStars } from "@/lib/stars";

// Star or unstar a person. Team logins only.
export async function POST(req: Request) {
  const session = await readSession((await cookies()).get(COOKIE)?.value);
  const body = await req.json().catch(() => ({}));
  const clientId = String(body.clientId ?? "");
  const id = String(body.id ?? "");
  const on = !!body.on;
  const shown: string[] = Array.isArray(body.current) ? body.current.filter((x: unknown) => typeof x === "string" && /^[a-f0-9]{24}$/.test(x)) : [];
  if (!session || session.role !== "team" || !getClient(clientId)) return NextResponse.json({ error: "Only the team can change stars." }, { status: 403 });
  if (!/^[a-f0-9]{24}$/.test(id)) return NextResponse.json({ error: "That isn’t a valid person." }, { status: 400 });
  // Start from what's saved; before the first save, start from the default list on screen.
  const saved = (await getStars(clientId)) ?? shown;
  const next = on ? [...saved, id] : saved.filter((x) => x !== id);
  await saveStars(clientId, next);
  return NextResponse.json({ ok: true, stars: next });
}
