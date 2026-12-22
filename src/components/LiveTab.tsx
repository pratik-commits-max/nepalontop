import { useMemo, useState } from "react";
import { Station, generateStations, TRAVEL_OPTIONS, TravelOption } from "../lib/airData";
import { AQI_BANDS, aqiInfo, typicalAqiFor } from "../lib/aqi";
import { Card, SectionTitle, StatPill } from "./ui";

const MAP_W = 640;
const MAP_H = 380;
const LON_MIN = 85.24;
const LON_MAX = 85.46;
const LAT_MIN = 27.64;
const LAT_MAX = 27.75;

const px = (lon: number) => 30 + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_W - 60);
const py = (lat: number) => 26 + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_H - 52);

function StationMap({
  stations,
  activeId,
  onPick,
}: {
  stations: Station[];
  activeId: string | null;
  onPick: (s: Station) => void;
}) {
  return (
    <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="w-full" role="img" aria-label="Kathmandu monitoring stations map">
      <defs>
        <linearGradient id="ktmBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9f2f4" />
          <stop offset="100%" stopColor="#d5e5eb" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={MAP_W} height={MAP_H} rx="14" fill="url(#ktmBg)" />
      {/* stylised valley ring road */}
      <ellipse
        cx={px(85.345)}
        cy={py(27.695)}
        rx={Math.abs(px(85.44) - px(85.25)) / 2}
        ry={Math.abs(py(27.645) - py(27.745)) / 2}
        fill="none"
        stroke="#8bbac6"
        strokeWidth="10"
        strokeOpacity="0.55"
        strokeDasharray="10 6"
      />
      <text x={px(85.25)} y={py(27.745)} fontSize="11" fill="#5b7183">
        Ring Road (schematic)
      </text>
      {stations.map((s) => {
        const info = aqiInfo(s.aqi);
        const isActive = activeId === s.id;
        return (
          <g key={s.id} className="cursor-pointer" onClick={() => onPick(s)} onMouseEnter={() => onPick(s)}>
            {isActive && (
              <circle cx={px(s.lon)} cy={py(s.lat)} r="14" fill={info.color} fillOpacity="0.2">
                <animate attributeName="r" values="10;16;10" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={px(s.lon)} cy={py(s.lat)} r={isActive ? 9 : 7} fill={info.color} stroke="#ffffff" strokeWidth="2.5" />
            <text x={px(s.lon)} y={py(s.lat) + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#ffffff">
              {s.aqi}
            </text>
            <text x={px(s.lon)} y={py(s.lat) - 12} textAnchor="middle" fontSize="11" fontWeight={isActive ? 700 : 500} fill="#12242e">
              {s.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function CityGauge({ aqi }: { aqi: number }) {
  const info = aqiInfo(aqi);
  const pct = info.aqi / 500;
  const r = 66;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center">
      <svg width="190" height="190" viewBox="0 0 190 190" role="img" aria-label={`City AQI ${info.aqi}`}>
        <circle cx="95" cy="95" r={r} fill="none" stroke="#e3edf1" strokeWidth="16" />
        <circle
          cx="95"
          cy="95"
          r={r}
          fill="none"
          stroke={info.color}
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={`${pct * c} ${c}`}
          transform="rotate(-90 95 95)"
          style={{ transition: "stroke-dasharray 600ms ease, stroke 400ms ease" }}
        />
        <text x="95" y="92" textAnchor="middle" fontSize="44" fontWeight="800" fill="#12242e" className="tabular">
          {info.aqi}
        </text>
        <text x="95" y="118" textAnchor="middle" fontSize="12" fill="#5b7183">
          city AQI
        </text>
      </svg>
      <div className="mt-1 rounded-full px-4 py-1.5 text-sm font-bold text-white" style={{ backgroundColor: info.color }}>
        {info.category}
      </div>
      <p className="mt-3 max-w-md text-center text-sm leading-relaxed text-deep-800">{info.advice}</p>
    </div>
  );
}

function TravelCard({ o }: { o: TravelOption }) {
  const score = Math.max(1, Math.round((1.5 - o.exposure) * 40));
  const color = o.exposure <= 0.7 ? "#3aa76d" : o.exposure <= 1.0 ? "#e3c23c" : "#d96448";
  return (
    <div className="rounded-xl bg-deep-50 p-4 ring-1 ring-deep-900/5 transition-shadow hover:shadow-card">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="text-2xl" aria-hidden="true">{o.emojiIcon}</span>
          <h4 className="font-semibold text-deep-900">{o.mode}</h4>
        </div>
        <span
          className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: color }}
        >
          Exposure {score}/100
        </span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-deep-800">{o.note}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <StatPill label="Cost" value={o.cost} />
        <StatPill label="Time vs. car" value={o.time} />
      </div>
    </div>
  );
}

export function LiveTab() {
  const stations = useMemo(() => generateStations(), []);
  const [activeId, setActiveId] = useState<string | null>(stations[0].id);
  const active = stations.find((s) => s.id === activeId) ?? stations[0];
  const cityAqi = Math.round(stations.reduce((a, s) => a + s.aqi, 0) / stations.length);

  const now = new Date();
  const typicalNow = typicalAqiFor(now.getHours(), now.getMonth());
  const deltaVsTypical = cityAqi - typicalNow;

  const worst = [...stations].sort((a, b) => b.aqi - a.aqi).slice(0, 3);
  const best = [...stations].sort((a, b) => a.aqi - b.aqi).slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card className="p-6">
          <SectionTitle title="Kathmandu Valley — Right Now" subtitle="Citywide picture across community monitoring stations." />
          <CityGauge aqi={cityAqi} />
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <StatPill label="vs. typical hour" value={`${deltaVsTypical >= 0 ? "+" : ""}${deltaVsTypical} AQI`} />
            <StatPill label="Stations" value={String(stations.length)} />
            <StatPill label="Peak station" value={`${worst[0].name} (${worst[0].aqi})`} />
            <StatPill label="Cleanest station" value={`${best[0].name} (${best[0].aqi})`} />
          </div>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Station Map" subtitle="Click a marker for pollutant details at that site." />
          <StationMap stations={stations} activeId={activeId} onPick={(s) => setActiveId(s.id)} />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <StatPill label="PM2.5" value={`${active.pm25} µg/m³`} />
            <StatPill label="PM10" value={`${active.pm10} µg/m³`} />
            <StatPill label="Station AQI" value={String(active.aqi)} />
          </div>
          <p className="mt-2 text-xs text-mist">
            Viewing <strong className="font-semibold text-deep-800">{active.name}</strong>.
          </p>
        </Card>
      </div>

      <Card className="p-6">
        <SectionTitle title="Station Ranking" subtitle="Hottest and cleanest spots in the valley right now." />
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <h4 className="mb-2 text-sm font-semibold text-rose-600">Most polluted</h4>
            <ul className="space-y-2">
              {worst.map((s, i) => {
                const info = aqiInfo(s.aqi);
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-xl bg-deep-50 px-3 py-2">
                    <span className="tabular w-5 text-sm font-bold text-mist">{i + 1}</span>
                    <span className="flex-1 text-sm font-medium text-deep-900">{s.name}</span>
                    <span className="tabular rounded-full px-2.5 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: info.color }}>
                      {s.aqi}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
          <div>
            <h4 className="mb-2 text-sm font-semibold text-emerald-600">Cleanest air</h4>
            <ul className="space-y-2">
              {best.map((s, i) => {
                const info = aqiInfo(s.aqi);
                return (
                  <li key={s.id} className="flex items-center gap-3 rounded-xl bg-deep-50 px-3 py-2">
                    <span className="tabular w-5 text-sm font-bold text-mist">{i + 1}</span>
                    <span className="flex-1 text-sm font-medium text-deep-900">{s.name}</span>
                    <span className="tabular rounded-full px-2.5 py-0.5 text-xs font-bold text-white" style={{ backgroundColor: info.color }}>
                      {s.aqi}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
        <div className="mt-5 border-t border-deep-100 pt-4">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {AQI_BANDS.map((b) => (
              <span key={b.category} className="flex items-center gap-1.5 text-xs text-mist">
                <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                {b.category}
              </span>
            ))}
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <SectionTitle
          title="Cleaner Travel Alternatives"
          subtitle="Exposure scores compare how much fine particulate you breathe in with each mode."
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TRAVEL_OPTIONS.map((o) => (
            <TravelCard key={o.mode} o={o} />
          ))}
        </div>
      </Card>
    </div>
  );
}
