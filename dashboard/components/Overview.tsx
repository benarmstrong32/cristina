import type { KpiRow, Snapshot } from "@/lib/types";
import { num, pct, usd } from "@/lib/format";
import { Funnel, Kpi } from "./ui";
import { PeopleTable } from "./PeopleTable";
import { AdsTable } from "./AdsTable";
import { AdsByLead } from "./AdsByLead";
import { NextSteps } from "./NextSteps";
import { NotableCompanies } from "./NotableCompanies";
import type { StarState } from "@/lib/stars";
import { TrendChart } from "./TrendChart";
import { IntroCalls } from "./IntroCalls";
import type { AdCreative } from "@/lib/data";
import type { ClientConfig } from "@/config/clients";
import type { NextStepsContent, NotableContent, PersonNotes } from "@/lib/content";

export const CLIENT_TABS = [
  { key: "overview", label: "Overview" },
  { key: "next", label: "What’s Changed Recently" },
  { key: "funnels", label: "Funnels" },
  { key: "people", label: "People" },
  { key: "calls", label: "Intro calls" },
  { key: "sources", label: "Which ad" },
  { key: "ads", label: "Ads" },
  { key: "counting", label: "How we count" },
] as const;
export type ClientTab = (typeof CLIENT_TABS)[number]["key"];

/** The client-facing page, one tab at a time. */
export function Overview({ k, snap, creatives, client, view, nextSteps, notable, personNotes, stars }: { k: KpiRow; snap: Snapshot; creatives: Record<string, AdCreative>; client: ClientConfig; view: ClientTab; nextSteps: NextStepsContent | null; notable: NotableContent | null; personNotes?: PersonNotes | null; stars: StarState }) {
  return (
    <>
      {view === "overview" && (<>
      <div className="grid kpis four">
        <Kpi tone="spend" label="Ad Spend" value={usd(k.spend)} hint="Spent on Meta ads" />
        <Kpi tone="lead" label="Leads" value={num(k.inquiries)} hint="Everyone who came in through the application page in this period, whether or not they finished it" />
        <Kpi tone="partial" label="Partial Applications" value={num(Math.max(0, k.started - k.submitted))} hint="Left their contact details on the application but didn’t submit it. Included in Leads." />
        <Kpi tone="qualified" label="Qualified Applicants" value={num(k.qualified)} hint="Completed the Funnel A application and passed its qualifying questions" goodOnly delta={{ now: k.qualified, prev: prevOf(k.qualified, k.qualified_chg) }} />
        <Kpi tone="reroute" label="Re-routed to Funnel B" value={num(k.disqualified)} hint={`Completed the application and were re-routed to the X-Ray offer by the qualifier form. ${k.funnel_b} opted in.`} />
        <Kpi tone="pdf" label="Got the Free X-Ray PDF" value={num(k.funnel_b)} hint="Funnel B opt-ins who requested the free X-Ray PDF. GoHighLevel doesn’t record whether they opened it." />
        <Kpi tone="sale" label="Purchased the X-Ray Course" value={num(k.funnel_b_purchases)} hint={k.funnel_b_purchases ? `Funnel B opt-ins who bought the course (${usd(k.funnel_b_revenue)} in sales)` : "Funnel B opt-ins who bought the course"} />
        <Kpi tone="cost" label="Cost Per Qualified Applicant" value={usd(k.cost_per_qualified)} hint="Ad spend ÷ qualified applicants" goodOnly delta={{ now: k.cost_per_qualified, prev: prevOf(k.cost_per_qualified, k.cost_per_qualified_chg), lowerIsBetter: true }} />
        <Kpi tone="booked" label="Booked Calls" value={num(k.booked)} hint="Applicants who booked a call with Chris (cancellations excluded)" goodOnly delta={{ now: k.booked, prev: prevOf(k.booked, k.booked_chg) }} />
        <Kpi tone="cost" label="Cost Per Booked Call" value={usd(k.cost_per_booked)} hint="Ad spend ÷ booked calls" goodOnly delta={{ now: k.cost_per_booked, prev: prevOf(k.cost_per_booked, k.cost_per_booked_chg), lowerIsBetter: true }} />
      </div>

      <h2 className="section">Campaign trends <span className="sub">week by week since the ads started (not affected by the date range)</span></h2>
      <TrendChart daily={snap.daily} start={snap.daily.find((d) => d.spend > 0)?.date} />

      {(() => {
        const all = snap.highlights;
        const r = k.range === "7d" || k.range === "30d" ? k.range : "max";
        const list = Array.isArray(all) ? all : (all[r] ?? all.max ?? []);
        const sub = r === "max" ? "best results since the campaign started" : `best results in this period (${r === "7d" ? "last 7 days" : "last 30 days"})`;
        return list.length > 0 && (
        <>
          <h2 className="section">Highlights <span className="sub">{sub}</span></h2>
          <div className="grid kpis">
            {list.map((h) => (
              <div className="card kpi highlight" key={h.key}>
                <div className="label">{HIGHLIGHT_LABELS[h.key] ?? h.key}</div>
                <div className="value hl tnum">{h.value}</div>
                <div className="hint">{h.detail}</div>
              </div>
            ))}
          </div>
        </>
        );
      })()}

      </>)}

      {view === "funnels" && (<>
      <h2 className="section">Funnel A: application to sale <span className="sub">people who reached each step in this period</span></h2>
      <Funnel
        steps={[
          { label: "Started application", value: k.started },
          { label: "Completed application", value: k.submitted },
          { label: "Qualified applicant", value: k.qualified },
          { label: "Booked call", value: k.booked },
          { label: "Attended call", value: k.attended },
          { label: "Customer", value: k.customers },
        ]}
      />
      <p className="note">
        {k.disqualified} applicant{k.disqualified === 1 ? " was" : "s were"} re-routed to Funnel B based on the qualifier form. Attended and customer counts fill in as calls are marked and deals move forward.
      </p>

      </>)}

      {view === "people" && (<>
      <NotableCompanies content={notable} people={snap.people} since={k.since} until={k.until} stars={stars} />

      <h2 className="section">People <span className="sub">everyone who entered either funnel since the ads started, and the furthest step they reached</span></h2>
      <PeopleTable people={snap.people} notes={personNotes?.notes} stars={stars} />

      </>)}

      {view === "calls" && <IntroCalls k={k} snap={snap} />}

      {view === "sources" && (<>
      <h2 className="section">Which ad each lead came from <span className="sub">the ad each person clicked before entering the funnel, from GoHighLevel’s tracking</span></h2>
      <AdsByLead people={snap.people} creatives={creatives} clientId={client.id} />

      </>)}

      {view === "ads" && (<>
      <h2 className="section">Active ads <span className="sub">ads running now, with results since the campaign started (not affected by the date range)</span></h2>
      <AdsTable ads={snap.adTable.filter((a) => a.status === "Active")} />

      {(() => {
        const off = snap.adTable
          .filter((a) => nextSteps?.turnedOffAds?.includes(a.ad_id) && a.status !== "Active")
          .map((a) => ({ ...a, status: "Turned off" }));
        return off.length > 0 && (<>
          <h2 className="section">Turned off ads <span className="sub">results from the whole time each ad ran</span></h2>
          <AdsTable ads={off} />
        </>);
      })()}

      <details className="card expand" style={{ marginTop: 16 }} open>
        <summary>Ad performance in this period</summary>
        <div className="mini">
          <Mini label="Impressions" value={num(k.impressions)} />
          <Mini label="Link clicks" value={num(k.link_clicks)} />
          <Mini label="Link CTR" value={pct(k.ctr, 2)} />
          <Mini label="Cost per link click" value={usd(k.cpc, true)} />
          <Mini label="CPM" value={usd(k.cpm, true)} />
          <Mini label="Landing page views" value={num(k.landing_page_views)} />
        </div>
      </details>
      </>)}

      {view === "counting" && (<>
      <h2 className="section">Why Meta shows a different number</h2>
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Count</th><th className="r">This period</th><th>What it is</th></tr></thead>
          <tbody>
            <tr><td>Leads reported by Meta</td><td className="r tnum">{num(k.meta_leads)}</td><td className="wrap">Every form submission Meta’s pixel saw from an ad click. One person who fills in two forms counts twice.</td></tr>
            <tr><td>Form submissions from ads in GoHighLevel</td><td className="r tnum">{num(k.ad_form_events)}</td><td className="wrap">Application submissions plus Funnel B opt-ins with Facebook or Instagram ad tracking. This should match Meta closely.</td></tr>
            <tr><td>People behind those submissions</td><td className="r tnum">{num(k.ad_form_people)}</td><td className="wrap">The same submissions, counted once per person.</td></tr>
          </tbody>
        </table>
      </div>

      <details className="card expand" style={{ marginTop: 16 }} open>
        <summary>What each number means</summary>
        <dl className="defs">
          <dt>Started application</dt><dd>Entered name and contact details on the first page of the Funnel A application but did not finish it.</dd>
          <dt>Completed application</dt><dd>Submitted the Sales Growth Call Qualifier survey (either version).</dd>
          <dt>Qualified applicant</dt><dd>Completed the application and was not re-routed to Funnel B by the qualifier form.</dd>
          <dt>Booked call</dt><dd>Booked a Sales Growth Strategy Call with Chris. Cancelled bookings are not counted.</dd>
          <dt>Attended call</dt><dd>The booking is marked Showed in GoHighLevel.</dd>
          <dt>Confirmed qualified</dt><dd>After the call, the opportunity reached Proposal Sent or Closed in the New Velocity Sales pipeline.</dd>
          <dt>Customer</dt><dd>The opportunity is marked Won or moved to Closed.</dd>
          <dt>Re-routed to Funnel B</dt><dd>Based on their answers to the qualifier form, sent to the X-Ray offer (Funnel B) instead of booking a call, and opted in.</dd>
          <dt>Lead</dt><dd>Anyone who came into GoHighLevel through the application page, whether or not they finished it or booked a call.</dd>
        </dl>
      </details>
      </>)}

      {view === "next" && <NextSteps snap={snap} content={nextSteps} />}
    </>
  );
}

const HIGHLIGHT_LABELS: Record<string, string> = {
  top_ad: "Top-performing ad",
  best_cpa: "Lowest cost per applicant",
  best_ctr: "Highest click-through rate",
  best_week: "Best week for applications",
  qual_rate: "Qualification rate",
  tracking: "Meta leads found in GoHighLevel",
};

/** The calc stores change as (now - prev) / prev; recover prev for the delta line. */
function prevOf(now: number | null, chg: number | null) {
  if (now == null || chg == null || chg === -1) return null;
  return now / (1 + chg);
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="label">{label}</div>
      <div className="value tnum">{value}</div>
    </div>
  );
}
