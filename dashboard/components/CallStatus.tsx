"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** A dropdown that changes an intro call's status in GoHighLevel. */
export function CallStatus({ clientId, eventId, status, label }: { clientId: string; eventId: string; status: string; label: string }) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const options: [string, string][] = [
    ["confirmed", status === "confirmed" ? label : "Booked (not marked yet)"],
    ["showed", "Attended"],
    ["noshow", "No-show"],
    ["cancelled", "Cancelled"],
  ];
  async function change(next: string) {
    const prev = value;
    setValue(next); setBusy(true); setErr("");
    try {
      const res = await fetch("/api/call-status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId, eventId, status: next }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Couldn’t save.");
      router.refresh();
    } catch (e) {
      setValue(prev); setErr(e instanceof Error ? e.message : "Couldn’t save.");
    } finally { setBusy(false); }
  }
  return (
    <span className="call-edit">
      <select aria-label="Call status" value={value} disabled={busy} onChange={(e) => change(e.target.value)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
      {busy && <span className="muted">Saving…</span>}
      {err && <span className="call-err">{err}</span>}
    </span>
  );
}
