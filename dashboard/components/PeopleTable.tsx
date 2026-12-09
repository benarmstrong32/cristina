import type { Person, Snapshot } from "@/lib/types";
import { shortDate } from "@/lib/format";
import type { StarState } from "@/lib/stars";
import { StarButton } from "./StarButton";

const pill = (v: string, good: string[], warn: string[], bad: string[] = []) =>
  v === "—" ? undefined : good.includes(v) ? "pill good" : warn.includes(v) ? "pill warn" : bad.includes(v) ? "pill bad" : "pill";

/** Application answers, labelled with the questions as asked on the form. */
const FORM_COLUMNS: { key: keyof Person; label: string; teamOnly?: boolean }[] = [
  { key: "role", label: "Job title / role" },
  { key: "company", label: "Company or website" },
  { key: "team_size", label: "Sales team size" },
  { key: "challenge", label: "Biggest thing holding the team back" },
  { key: "budget", label: "Budget for sales training", teamOnly: true },
  { key: "timeline", label: "When looking to make a change" },
  { key: "decision_maker", label: "Who makes the final call" },
  { key: "training", label: "How the team is trained today" },
  { key: "notes", label: "Anything else Chris should know" },
  { key: "email", label: "Email" },
  { key: "phone", label: "Phone" },
];

function phone(v: string) {
  const d = v.replace(/\D/g, "");
  const us = d.length === 11 && d.startsWith("1") ? d.slice(1) : d;
  return us.length === 10 ? `(${us.slice(0, 3)}) ${us.slice(3, 6)}-${us.slice(6)}` : v;
}

/** Everyone who entered either funnel: furthest step reached plus everything they told us on the form. */
export function PeopleTable({ people, showTracking, notes = {}, stars, hide = [] }: { people: Snapshot["people"]; showTracking?: boolean; notes?: Record<string, string>; stars?: StarState; hide?: string[] }) {
  const hidden = new Set(hide);
  const starOn = new Set(stars?.starred ?? []);
  const canStar = !!stars?.canStar;
  // Only show answer columns that someone actually filled in.
  // The client view is trimmed: no budget answer, no sales outcome.
  const team = !!showTracking;
  const cols = FORM_COLUMNS.filter((c) => (team || !c.teamOnly) && people.some((p) => p[c.key]));
  const span = 6 + cols.length + (team ? 3 : 0);
  return (
    <div className="card table-wrap people-wide">
      <table className="people">
        <thead>
          <tr>
            <th>First seen</th><th>Name</th>
            <th>Funnel A application</th><th>Funnel B</th><th>Call with Chris</th>
            {team && <th>Sales outcome</th>}
            {cols.map((c) => <th key={c.key}>{c.label}</th>)}
            {showTracking && <th>Ad tracking</th>}
            {showTracking && <th>9miles media lead tag</th>}
            <th>Ad</th>
          </tr>
        </thead>
        <tbody>
          {people.length === 0 && <tr><td colSpan={span}>Nobody has entered either funnel yet.</td></tr>}
          {people.filter((p) => !hidden.has(p.person)).map((p) => (
            <tr key={p.person}>
              <td className="tnum">{shortDate(p.first_date)}</td>
              <td className={notes[p.email?.toLowerCase()] ? "wrap" : undefined}>
                <span className="name-cell">
                  {canStar && stars && <StarButton clientId={stars.clientId} id={stars.ids[p.person]} starred={starOn.has(stars.ids[p.person])} current={stars.starred} />}
                  <strong>{p.name}</strong>
                </span>
                {notes[p.email?.toLowerCase()] && <div className="person-note">{notes[p.email.toLowerCase()]}</div>}
              </td>
              <td><span className={pill(p.funnel_a, ["Completed · qualified"], ["Started, did not finish"])}>{p.funnel_a}</span></td>
              <td className={p.funnel_b.length > 30 ? "wrap" : undefined}>{["Opted in", "Funnel A qualified", "Purchased course"].includes(p.funnel_b) ? <span className="pill good">{p.funnel_b}</span> : p.funnel_b === "—" ? p.funnel_b : <span className="pill warn">{p.funnel_b}</span>}</td>
              <td><span className={pill(p.call, ["Attended"], ["Booked · nurturing lead"], ["No-show"])}>{p.call}</span></td>
              {team && <td><span className={pill(p.sales, ["Customer"], [], ["Lost"])}>{p.sales}</span></td>}
              {cols.map((c) => {
                const v = String(p[c.key] ?? "");
                return (
                  <td key={c.key} className={c.key === "notes" || c.key === "challenge" ? "wrap" : undefined}>
                    {!v ? "—" : c.key === "email" ? <a href={`mailto:${v}`}>{v}</a> : c.key === "phone" ? <span className="tnum">{phone(v)}</span> : v}
                  </td>
                );
              })}
              {showTracking && <td>{p.from_ads}</td>}
              {showTracking && <td><span className={p.lead_tag === "Yes" ? "pill good" : "pill warn"}>{p.lead_tag}</span></td>}
              <td>{p.ad_name || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
