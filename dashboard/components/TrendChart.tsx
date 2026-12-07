"use client";
import { useState } from "react";
import { BarChart } from "./BarChart";

type Day = { date: string; spend: number; link_clicks?: number; leads?: number; qualified?: number; booked?: number };
type Metric = { key: string; label: string; format: "usd" | "int"; color: string; value: (w: Week) => number | null; note: string };
type Week = { date: string; spend: number; clicks: number; leads: number; qualified: number; booked: number };

const METRICS: Metric[] = [
  { key: "leads", label: "Leads", format: "int", color: "#0098F0", value: (w) => w.leads, note: "People who came in through the application page each week" },
  { key: "qualified", label: "Qualified applicants", format: "int", color: "#0D223F", value: (w) => w.qualified, note: "Applicants who passed the qualifying questions each week" },
  { key: "booked", label: "Booked calls", format: "int", color: "#FF7E00", value: (w) => w.booked, note: "Applicants who booked a call with Chris each week" },
  { key: "clicks", label: "Link clicks", format: "int", color: "#00AEEF", value: (w) => w.clicks, note: "Clicks from the ads to the application page each week" },
  { key: "cpc", label: "Cost per click", format: "usd", color: "#00AEEF", value: (w) => (w.clicks ? w.spend / w.clicks : null), note: "Ad spend ÷ link clicks each week. Lower is better" },
  { key: "spend", label: "Ad spend", format: "usd", color: "#0098F0", value: (w) => w.spend, note: "Spent on Meta ads each week" },
];

/** Monday that starts the week containing `d` (YYYY-MM-DD). */
function weekOf(d: string) {
  const t = new Date(d + "T12:00:00Z");
  t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7));
  return t.toISOString().slice(0, 10);
}

/** Campaign trends by week, with a picker for which number to show. */
export function TrendChart({ daily, start }: { daily: Day[]; start?: string }) {
  const [key, setKey] = useState("leads");
  const weeks = new Map<string, Week>();
  for (const d of daily) {
    if (start && d.date < start) continue;
    const k = weekOf(d.date);
    const w = weeks.get(k) ?? { date: k, spend: 0, clicks: 0, leads: 0, qualified: 0, booked: 0 };
    w.spend += d.spend; w.clicks += d.link_clicks ?? 0; w.leads += d.leads ?? 0; w.qualified += d.qualified ?? 0; w.booked += d.booked ?? 0;
    weeks.set(k, w);
  }
  const list = [...weeks.values()].sort((a, b) => a.date.localeCompare(b.date));
  const m = METRICS.find((x) => x.key === key)!;
  const data = list.map((w) => ({ date: w.date, value: Math.round((m.value(w) ?? 0) * 100) / 100 }));
  return (
    <div className="card trend">
      <div className="trend-tabs" role="tablist">
        {METRICS.map((x) => (
          <button key={x.key} role="tab" aria-selected={x.key === key} className={x.key === key ? "on" : undefined} onClick={() => setKey(x.key)}>{x.label}</button>
        ))}
      </div>
      <BarChart data={data} color={m.color} format={m.format} label={`${m.label} per week`} tipPrefix="Week of " />
      <p className="hint">{m.note}. Each bar is one week (Monday to Sunday); the latest week may still be in progress.</p>
    </div>
  );
}
