"use client";
import { useState } from "react";

type Point = { date: string; value: number };

/** Line chart with dots, light gridlines and a hover tooltip. */
export function LineChart({ data, color, label, tipPrefix = "" }: { data: Point[]; color: string; label: string; tipPrefix?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 560, H = 180, padL = 36, padR = 14, padB = 22, padT = 12;
  const max = Math.max(1, ...data.map((d) => d.value));
  const nice = niceMax(max);
  const plotW = W - padL - padR, plotH = H - padB - padT;
  const x = (i: number) => padL + (data.length <= 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
  const y = (v: number) => padT + plotH - (v / nice) * plotH;
  const ticks = [0, nice / 2, nice].filter(Number.isInteger);
  const labelEvery = Math.ceil(data.length / 6);
  const path = data.map((d, i) => `${i ? "L" : "M"}${x(i)},${y(d.value)}`).join(" ");
  const area = data.length ? `${path} L${x(data.length - 1)},${padT + plotH} L${x(0)},${padT + plotH} Z` : "";
  const step = data.length > 1 ? plotW / (data.length - 1) : plotW;
  const h = hover != null ? data[hover] : null;
  return (
    <div className="chart" onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid-line" x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} />
            <text className="axis tnum" x={padL - 6} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        <path d={area} fill={color} opacity={0.08} />
        <path d={path} fill="none" stroke={color} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
        {data.map((d, i) => (
          <g key={d.date}>
            <circle cx={x(i)} cy={y(d.value)} r={hover === i ? 5.5 : 4} fill={color} stroke="var(--surface, #fff)" strokeWidth={2} />
            {i % labelEvery === 0 && <text className="axis" x={x(i)} y={H - 6} textAnchor="middle">{short(d.date)}</text>}
            <rect className="hit" x={x(i) - step / 2} y={padT} width={step} height={plotH} fill="transparent" onMouseEnter={() => setHover(i)} />
          </g>
        ))}
      </svg>
      {h && hover != null && (
        <div className="tip tnum" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.value) / H) * 100}%` }}>
          {tipPrefix}{short(h.date)} · {h.value.toLocaleString("en-US")}
        </div>
      )}
    </div>
  );
}

function short(d: string) {
  return new Date(d + "T12:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}
function niceMax(v: number) {
  if (v <= 4) return 4;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}
