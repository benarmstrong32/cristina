import type { NotableContent } from "@/lib/content";
import type { Person } from "@/lib/types";
import { shortDate } from "@/lib/format";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");

/** Leads from verified, well-established companies, with why they stand out. Follows the date range. */
export function NotableCompanies({ content: NOTABLE_COMPANIES, people, since, until }: { content: NotableContent | null; people: Person[]; since: string; until: string }) {
  if (!NOTABLE_COMPANIES || !NOTABLE_COMPANIES.items.length) return null;
  // A prospect shows when the person first came in during the selected period.
  const firstSeen = new Map(people.map((p) => [norm(p.name), p.first_date]));
  const items = NOTABLE_COMPANIES.items.filter((c) => {
    const d = firstSeen.get(norm(c.lead));
    return d ? d >= since && d <= until : false;
  });
  return (
    <>
      <h2 className="section">Highly qualified prospects <span className="sub">leads from established companies we could verify · {shortDate(since)} – {shortDate(until)}</span></h2>
      {items.length === 0 ? (
        <p className="note">No highly qualified prospects came in during this period. Choose a longer date range to see earlier ones.</p>
      ) : (
      <div className="grid kpis notable">
        {items.map((c) => (
          <div className="card notable-card" key={c.company}>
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
        ))}
      </div>
      )}
    </>
  );
}
