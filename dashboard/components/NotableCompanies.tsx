import type { NotableContent } from "@/lib/content";
import type { Person } from "@/lib/types";
import type { StarState } from "@/lib/stars";
import { shortDate } from "@/lib/format";
import { StarButton } from "./StarButton";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** Starred people who came in during the selected period. */
export function prospectsInRange(people: Person[], stars: StarState, since: string, until: string) {
  const on = new Set(stars.starred);
  return people.filter((p) => on.has(stars.ids[p.person]) && p.first_date >= since && p.first_date <= until);
}

function status(p: Person) {
  if (p.call === "Attended") return "Attended a call";
  if (p.call.startsWith("Booked")) return "Booked a call";
  if (p.call === "Cancelled") return "Booked, then cancelled";
  if (p.funnel_a === "Completed · qualified") return "Qualified";
  if (p.funnel_a.startsWith("Completed")) return "Re-routed to Funnel B";
  if (p.funnel_a.startsWith("Started")) return "Started application";
  return "Lead";
}

/** "Highly qualified prospects": people the team starred, with research where we have it. */
export function NotableCompanies({ content, people, since, until, stars }: { content: NotableContent | null; people: Person[]; since: string; until: string; stars: StarState }) {
  const research = new Map((content?.items ?? []).map((c) => [norm(c.lead), c]));
  const list = prospectsInRange(people, stars, since, until);
  return (
    <>
      <h2 className="section">Highly qualified prospects <span className="sub">{stars.canStar ? "star anyone in the People table to add them here" : "the prospects we’d prioritize"} · {shortDate(since)} – {shortDate(until)}</span></h2>
      {list.length === 0 ? (
        <p className="note">No highly qualified prospects came in during this period. Choose a longer date range to see earlier ones.</p>
      ) : (
      <div className="grid kpis notable">
        {list.map((p) => {
          const c = research.get(norm(p.name));
          const star = stars.canStar && <StarButton clientId={stars.clientId} id={stars.ids[p.person]} starred current={stars.starred} />;
          if (c) return (
            <div className={`card notable-card${star ? " with-star" : ""}`} key={p.person}>
              {star}
              <div className="notable-head">
                <span className="notable-company">{c.company}</span>
                <span className="pill good">{c.fit}</span>
              </div>
              <div className="notable-lead">{c.lead} · <span>{c.role}</span></div>
              <p>{c.why}</p>
              <div className="notable-sources">
                {c.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label} ↗</a>)}
              </div>
            </div>
          );
          const role = [p.role, p.team_size && `${p.team_size.replace("-", "–")}${/rep/i.test(p.team_size) ? "" : " team"}`].filter(Boolean).join(" · ");
          return (
            <div className={`card notable-card${star ? " with-star" : ""}`} key={p.person}>
              {star}
              <div className="notable-head">
                <span className="notable-company">{p.company || p.name}</span>
                <span className="pill good">{status(p)}</span>
              </div>
              {stars.canStar && <div className="research-pending">Research in progress: Claude will add company details here.</div>}
              <div className="notable-lead">{p.name}{role && <> · <span>{role}</span></>}</div>
              {p.challenge && <p><strong>Biggest challenge:</strong> {p.challenge}</p>}
              {p.notes && <p>{p.notes}</p>}
              <div className="notable-sources">
                {p.phone && <span className="tnum">{p.phone}</span>}
                {p.email && <a href={`mailto:${p.email}`}>{p.email}</a>}
              </div>
            </div>
          );
        })}
      </div>
      )}
    </>
  );
}
