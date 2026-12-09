import type { KpiRow, Snapshot } from "@/lib/types";
import { num } from "@/lib/format";
import { shortDate } from "@/lib/format";
import { Kpi } from "./ui";

const pill = (v: string) => (v === "Attended" ? "pill good" : v === "Nurturing lead" ? "pill warn" : v === "No-show" ? "pill bad" : "pill");

/** Intro calls with Chris: counts for the period plus every booking. Shared by the team and client views. */
export function IntroCalls({ k, snap, team }: { k: KpiRow; snap: Snapshot; team?: boolean }) {
  return (
    <>
      <div className="grid kpis four">
        <Kpi label="Calls booked" value={num(k.booked)} hint="Booked in this period, not cancelled" />
        <Kpi label="Calls attended" value={num(k.attended)} hint={team ? "Marked Showed in GoHighLevel, or confirmed by the team" : "Calls that took place with Chris"} />
        <Kpi label="Upcoming" value={num(k.upcoming)} hint="Scheduled, not yet happened" />
        <Kpi label="Nurturing leads" value={num(k.unmarked)} hint={team ? "Booked calls whose time has passed, still marked confirmed in GoHighLevel" : "Booked calls whose time has passed and haven’t been marked yet"} />
      </div>
      <h2 className="section">All intro calls <span className="sub">{team ? "test bookings hidden" : "every call booked with Chris since the ads started"}</span></h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Call time</th><th>Prospect</th><th>Booked</th><th>Status</th></tr></thead>
          <tbody>
            {snap.calls.length === 0 && <tr><td colSpan={4}>No intro calls booked yet.</td></tr>}
            {snap.calls.map((c) => (
              <tr key={c.id}>
                <td className="tnum">{c.start_label}</td><td>{c.name}</td><td className="tnum">{shortDate(c.booked_date)}</td>
                <td><span className={pill(c.outcome)}>{c.outcome}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
