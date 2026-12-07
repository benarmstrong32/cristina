import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { cookies } from "next/headers";
import { getClient } from "@/config/clients";
import { COOKIE, readSession } from "@/lib/session";
import { liveTag } from "@/lib/data";

const GHL = "https://services.leadconnectorhq.com";
const STATUSES = ["confirmed", "showed", "noshow", "cancelled"];

// Updates one intro call's status in GoHighLevel, then clears the cached data.
export async function POST(req: Request) {
  const session = await readSession((await cookies()).get(COOKIE)?.value);
  const body = await req.json().catch(() => ({}));
  const clientId = String(body.clientId ?? "");
  const eventId = String(body.eventId ?? "");
  const status = String(body.status ?? "");
  const c = getClient(clientId);
  if (!session || !c || (session.role === "client" && session.clientId !== clientId)) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }
  if (!/^[A-Za-z0-9]+$/.test(eventId) || !STATUSES.includes(status)) {
    return NextResponse.json({ error: "That update isn’t valid." }, { status: 400 });
  }
  const token = process.env[c.ghlTokenEnv];
  if (!token) return NextResponse.json({ error: "GoHighLevel isn’t connected." }, { status: 500 });
  const headers = { Authorization: `Bearer ${token}`, Version: "2021-04-15", Accept: "application/json", "Content-Type": "application/json" };
  const url = `${GHL}/calendars/events/appointments/${eventId}`;

  // Only calls on this client's intro-call calendar can be changed.
  const cur = await fetch(url, { headers, cache: "no-store" });
  const curJson = await cur.json().catch(() => ({}));
  const appt = curJson.appointment ?? curJson.event ?? curJson;
  if (!cur.ok || appt?.calendarId !== c.introCalendarId || appt?.locationId && appt.locationId !== c.ghlLocationId) {
    return NextResponse.json({ error: "That call couldn’t be found." }, { status: 404 });
  }
  if ((appt.appointmentStatus || "").toLowerCase() !== status) {
    const res = await fetch(url, { method: "PUT", headers, body: JSON.stringify({ appointmentStatus: status }), cache: "no-store" });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      return NextResponse.json({ error: `GoHighLevel didn’t accept the change: ${j?.message ?? res.status}` }, { status: 502 });
    }
  }
  revalidateTag(liveTag(clientId));
  return NextResponse.json({ ok: true });
}
