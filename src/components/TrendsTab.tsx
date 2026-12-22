import { useMemo, useState } from "react";
import { generateDailyAqi, generateHourlyAqi, HEALTH_TIPS } from "../lib/airData";
import { colorOf, aqiInfo, typicalAqiFor } from "../lib/aqi";
import { Card, SectionTitle, StatPill } from "./ui";

function LineChart({
  data,
  height = 240,
  yLabel,
  xTickEvery,
}: {
  data: { label: string; aqi: number }[];
  height?: number;
  yLabel: string;
  xTickEvery: number;
}) {
  const W = 760;
  const PAD = { top: 16, right: 16, bottom: 42, left: 52 };
  const H = height;
  const max = Math.max(160, ...data.map((d) => d.aqi)) * 1.1;
  const sx = (i: number) =>
    PAD.left + (i / Math.max(1, data.length - 1)) * (W - PAD.left - PAD.right);
  const sy = (v: number) => H - PAD.bottom - (v / max) * (H - PAD.top - PAD.bottom);

  const path = data.map((d, i) => `${i === 0 ? "M" : "L"}${sx(i).toFixed(1)},${sy(d.aqi).toFixed(1)}`).join(" ");
  const area = `${path} L${sx(data.length - 1).toFixed(1)},${(H - PAD.bottom).toFixed(1)} L${sx(0).toFixed(1)},${(H - PAD.bottom).toFixed(1)} Z`;
  const ticks = [50, 100, 150, 200, 300].filter((t) => t < max);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={yLabel}>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={sy(t)} y2={sy(t)} stroke="#e3edf1" />
          <text x={PAD.left - 8} y={sy(t) + 4} textAnchor="end" fontSize="11" fill="#5b7183" className="tabular">
            {t}
          </text>
        </g>
      ))}
      <path d={area} fill="#3d7d92" fillOpacity="0.1" />
      <path d={path} fill="none" stroke="#2f6579" strokeWidth="2.5" strokeLinejoin="round" />
      {data.map((d, i) =>
        i % xTickEvery === 0 ? (
          <g key={i}>
            <circle cx={sx(i)} cy={sy(d.aqi)} r="3" fill={colorOf(d.aqi)} />
            <text x={sx(i)} y={H - PAD.bottom + 18} textAnchor="middle" fontSize="10.5" fill="#5b7183">
              {d.label}
            </text>
          </g>
        ) : null
      )}
      <text x={12} y={PAD.top + 4} fontSize="11" fill="#5b7183">
        AQI
      </text>
    </svg>
  );
}

function BarChart({ data }: { data: { label: string; aqi: number }[] }) {
  const W = 760;
  const H = 260;
  const PAD = { top: 16, right: 16, bottom: 46, left: 52 };
  const max = Math.max(...data.map((d) => d.aqi)) * 1.15;
  const bw = (W - PAD.left - PAD.right) / data.length;
  const sy = (v: number) => H - PAD.bottom - (v / max) * (H - PAD.top - PAD.bottom);
  const ticks = [50, 100, 150, 200, 300].filter((t) => t < max);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Daily average AQI, last 30 days">
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={W - PAD.right} y1={sy(t)} y2={sy(t)} stroke="#e3edf1" />
          <text x={PAD.left - 8} y={sy(t) + 4} textAnchor="end" fontSize="11" fill="#5b7183" className="tabular">
            {t}
          </text>
        </g>
      ))}
      {data.map((d, i) => (
        <g key={d.label + i}>
          <rect
            x={PAD.left + i * bw + bw * 0.14}
            y={sy(d.aqi)}
            width={bw * 0.72}
            height={H - PAD.bottom - sy(d.aqi)}
            rx="3"
            fill={colorOf(d.aqi)}
            fillOpacity="0.85"
          >
            <title>{`${d.label}: AQI ${d.aqi}`}</title>
          </rect>
          {i % 4 === 0 && (
            <text x={PAD.left + i * bw + bw / 2} y={H - PAD.bottom + 18} textAnchor="middle" fontSize="10.5" fill="#5b7183">
              {d.label}
            </text>
          )}
        </g>
      ))}
      <text x={12} y={PAD.top + 4} fontSize="11" fill="#5b7183">
        AQI
      </text>
    </svg>
  );
}

export function TrendsTab() {
  const hourly = useMemo(() => generateHourlyAqi(), []);
  const daily = useMemo(() => generateDailyAqi(), []);

  const [mode, setMode] = useState<"hourly" | "daily">("hourly");

  const hourSeries = useMemo(
    () => hourly.map((h) => ({ label: `${String(h.hour).padStart(2, "0")}:00`, aqi: h.aqi })),
    [hourly]
  );
  const daySeries = useMemo(() => daily.map((d) => ({ label: d.day, aqi: d.aqi })), [daily]);

  const stats = useMemo(() => {
    const all = mode === "hourly" ? hourSeries : daySeries;
    const avg = all.reduce((a, b) => a + b.aqi, 0) / all.length;
    const peak = all.reduce((a, b) => (b.aqi > a.aqi ? b : a), all[0]);
    const low = all.reduce((a, b) => (b.aqi < a.aqi ? b : a), all[0]);
    const first3 = all.slice(0, 3).reduce((a, b) => a + b.aqi, 0) / 3;
    const last3 = all.slice(-3).reduce((a, b) => a + b.aqi, 0) / 3;
    return {
      avg,
      peak,
      low,
      trend: last3 - first3,
      daysAbove: daySeries.filter((d) => d.aqi > 150).length,
    };
  }, [hourSeries, daySeries, mode]);

  const peakHours = useMemo(() => {
    const byHour: Record<number, number[]> = {};
    hourSeries.forEach((h) => {
      const key = Number(h.label.slice(0, 2));
      (byHour[key] ??= []).push(h.aqi);
    });
    return Object.entries(byHour)
      .map(([hour, vals]) => ({ hour: Number(hour), avg: vals.reduce((a, b) => a + b, 0) / vals.length }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 3);
  }, [hourSeries]);

  const seasonal = useMemo(
    () =>
      ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((m, i) => ({
        label: m,
        aqi: typicalAqiFor(12, i),
      })),
    []
  );

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <SectionTitle
          title="How Pollution Moves Through Time"
          subtitle="Illustrative patterns: dry winter months and rush hours drive the valley's PM2.5 peaks."
        />
        <div className="mb-4 flex gap-1 rounded-xl bg-deep-50 p-1" role="tablist">
          {(["hourly", "daily"] as const).map((m) => (
            <button
              key={m}
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                mode === m ? "bg-deep-700 text-white shadow" : "text-deep-700 hover:bg-deep-100"
              }`}
            >
              {m === "hourly" ? "Last 48 hours" : "Last 30 days"}
            </button>
          ))}
        </div>
        {mode === "hourly" ? (
          <LineChart data={hourSeries} yLabel="Hourly AQI, last 48 hours" xTickEvery={6} />
        ) : (
          <BarChart data={daySeries} />
        )}
        <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-5">
          <StatPill label="Average AQI" value={String(Math.round(stats.avg))} />
          <StatPill label="Peak" value={`${stats.peak.aqi} (${stats.peak.label})`} />
          <StatPill label="Lowest" value={`${stats.low.aqi} (${stats.low.label})`} />
          <StatPill
            label={mode === "hourly" ? "Recent vs. earlier" : "Trend direction"}
            value={`${stats.trend >= 0 ? "+" : ""}${Math.round(stats.trend)}`}
          />
          <StatPill label="Days above 150 AQI" value={`${stats.daysAbove} of 30`} />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <SectionTitle title="Rush-Hour Peaks" subtitle="Hours when roadside exposure is typically worst." />
          <BarChart data={seasonal.map((s) => ({ label: s.label, aqi: s.aqi }))} />
          <p className="mt-3 text-sm leading-relaxed text-deep-800">
            Typical monthly pattern: pollution builds through the dry winter (Nov–Feb) when cold air traps
            particles in the valley, then the monsoon (Jun–Sep) washes the air clean.
          </p>
        </Card>

        <Card className="p-6">
          <SectionTitle title="What This Means For Your Day" subtitle="Peak exposure windows and the current advice band." />
          <div className="space-y-2.5">
            {peakHours.map((p) => (
              <div key={p.hour} className="flex items-center gap-3 rounded-xl bg-deep-50 px-4 py-3">
                <span className="tabular w-14 text-sm font-bold text-deep-900">
                  {String(p.hour).padStart(2, "0")}:00
                </span>
                <span className="flex-1 text-sm text-deep-800">
                  {p.hour === 9
                    ? "Morning rush — school runs and commuter traffic pile up."
                    : p.hour >= 18
                      ? "Evening rush — heaviest exposure window of the day."
                      : "Elevated traffic period."}
                </span>
                <span className="tabular rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                  avg {Math.round(p.avg)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-xl bg-deep-50 p-4 text-sm leading-relaxed text-deep-800">
            <strong className="font-semibold text-deep-900">Best time to be outside:</strong> mid-afternoon
            (13:00–15:00), when valley air typically hits its daily low. Ventilate your home in that window on
            dry-season days.
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <SectionTitle title="Health Precautions By Air Quality Level" subtitle="What to do at each AQI band." />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {HEALTH_TIPS.map((band) => {
            const sample = band.aqiMax >= 300 ? 350 : band.aqiMax - 25;
            const info = aqiInfo(sample);
            return (
              <div key={band.title} className="rounded-xl ring-1 ring-deep-900/5" style={{ backgroundColor: `${info.color}12` }}>
                <div className="flex items-center gap-2 border-b border-deep-900/5 px-4 py-3">
                  <span className="inline-block h-3 w-3 rounded-full" style={{ backgroundColor: info.color }} />
                  <h4 className="text-sm font-semibold text-deep-900">{band.title}</h4>
                </div>
                <ul className="space-y-2 px-4 py-3">
                  {band.tips.map((t, i) => (
                    <li key={i} className="flex gap-2 text-sm leading-relaxed text-deep-800">
                      <span className="mt-1.5 inline-block h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: info.color }} />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
