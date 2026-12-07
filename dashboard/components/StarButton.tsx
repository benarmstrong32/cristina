"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

/** Star toggle: starred people move to "Highly qualified prospects". */
export function StarButton({ clientId, id, starred, current }: { clientId: string; id: string; starred: boolean; current: string[] }) {
  const router = useRouter();
  const [on, setOn] = useState(starred);
  const [busy, setBusy] = useState(false);
  async function toggle() {
    const next = !on;
    setOn(next); setBusy(true);
    try {
      const res = await fetch("/api/stars", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId, id, on: next, current }) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Couldn’t save.");
      router.refresh();
    } catch (e) {
      setOn(!next);
      alert(e instanceof Error ? e.message : "Couldn’t save.");
    } finally { setBusy(false); }
  }
  return (
    <button type="button" className={on ? "star on" : "star"} onClick={toggle} disabled={busy}
      aria-pressed={on} title={on ? "Remove from highly qualified prospects" : "Add to highly qualified prospects"}>
      {on ? "★" : "☆"}
    </button>
  );
}
