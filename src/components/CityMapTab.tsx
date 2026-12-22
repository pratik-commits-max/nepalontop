import { useMemo, useState } from "react";
import {
  GREEN_ZONES,
  HOTSPOTS,
  RIVERS,
  Station,
  generateStations,
} from "../lib/airData";
import { aqiInfo } from "../lib/aqi";
import { Card, SectionTitle, StatPill } from "./ui";

const MAP_W = 860;
const MAP_H = 560;
const LON_MIN = 85.24;
const LON_MAX = 85.46;
const LAT_MIN = 27.58;
const LAT_MAX = 27.78;

const px = (lon: number) => 30 + ((lon - LON_MIN) / (LON_MAX - LON_MIN)) * (MAP_W - 60);
const py = (lat: number) => 26 + ((LAT_MAX - lat) / (LAT_MAX - LAT_MIN)) * (MAP_H - 52);

const RING_ROAD_CX = px((LON_MIN + LON_MAX) / 2) - 6;
const RING_ROAD_CY = py((LAT_MIN + LAT_MAX) / 2) - 4;
const RING_ROAD_RX = Math.abs(px(85.445) - px(85.255)) / 2;
const RING_ROAD_RY = Math.abs(py(27.635) - py(27.76)) / 2;

type Layer = "hotspots" | "stations" | "green" | "rivers" | "roads";

const LAYER_META: { id: Layer; label: string; color: string }[] = [
  { id: "stations", label: "Monitoring stations", color: "#3d7d92" },
  { id: "hotspots", label: "Pollution hotspots", color: "#d96448" },
  { id: "green", label: "Green zones", color: "#3aa76d" },
  { id: "rivers", label: "Rivers", color: "#4a90c2" },
  { id: "roads", label: "Ring Road", color: "#e69b3c" },
];

const ROAD_LABEL = { x: px(85.256), y: py(27.755) };

function CityMap({
  stations,
  onPickStation,
  onPickHotspot,
  onPickGreen,
  selected,
  layers,
}: {
  stations: Station[];
  onPickStation: (id: string) => void;
  onPickHotspot: (id: string) => void;
  onPickGreen: (id: string) => void;
  selected: { type: "station" | "hotspot" | "green"; id: string } | null;
  layers: Record<Layer, boolean>;
}) {
  return (
    <svg
      viewBox={`0 0 ${MAP_W} ${MAP_H}`}
      className="w-full"
      role="img"
      aria-label="Interactive Kathmandu air quality map"
    >
      <defs>
        <linearGradient id="mapBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e9f2f4" />
          <stop offset="100%" stopColor="#d5e5eb" />
        </linearGradient>
        <radialGradient id="hotspotGlow">
          <stop offset="0%" stopColor="#d96448" stopOpacity="0.5" />
          <stop offset="70%" stopColor="#d96448" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#d96448" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="greenGlow">
          <stop offset="0%" stopColor="#3aa76d" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3aa76d" stopOpacity="0.05" />
        </radialGradient>
      </defs>

      <rect x="0" y="0" width={MAP_W} height={MAP_H} rx="14" fill="url(#mapBg)" />

      {/* valley rim (hills) */}
      <ellipse
        cx={RING_ROAD_CX}
        cy={RING_ROAD_CY}
        rx={RING_ROAD_RX * 1.22}
        ry={RING_ROAD_RY * 1.24}
        fill="#c3d9d2"
        fillOpacity="0.6"
        stroke="#a9c6bd"
        strokeDasharray="3 5"
      />
      <text x={px(85.245)} y={py(27.608)} fontSize="11" fill="#5b7183" fontStyle="italic">
        Valley rim hills
      </text>

      {layers.roads && (
        <g>
          <ellipse
            cx={RING_ROAD_CX}
            cy={RING_ROAD_CY}
            rx={RING_ROAD_RX}
            ry={RING_ROAD_RY}
            fill="none"
            stroke="#e69b3c"
            strokeWidth="7"
            strokeOpacity="0.75"
          />
          <ellipse
            cx={RING_ROAD_CX}
            cy={RING_ROAD_CY}
            rx={RING_ROAD_RX * 0.45}
            ry={RING_ROAD_RY * 0.45}
            fill="none"
            stroke="#e69b3c"
            strokeWidth="4"
            strokeOpacity="0.5"
            strokeDasharray="8 6"
          />
          <text x={ROAD_LABEL.x} y={ROAD_LABEL.y} fontSize="11.5" fill="#a05e1f" fontWeight="600">
            Ring Road
          </text>
        </g>
      )}

      {layers.green &&
        GREEN_ZONES.map((g) => {
          const isSel = selected?.type === "green" && selected.id === g.id;
          return (
            <g key={g.id} className="cursor-pointer" onClick={() => onPickGreen(g.id)}>
              <circle
                cx={px(g.lon)}
                cy={py(g.lat)}
                r={g.radius}
                fill="url(#greenGlow)"
                stroke={isSel ? "#2e9e6b" : "#3aa76d"}
                strokeWidth={isSel ? 2.5 : 1.5}
                strokeDasharray="4 4"
              />
              <text
                x={px(g.lon)}
                y={py(g.lat) - g.radius - 5}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={isSel ? 700 : 500}
                fill="#256b4b"
              >
                {g.name}
              </text>
            </g>
          );
        })}

      {layers.rivers &&
        RIVERS.map((r) => (
          <g key={r.id}>
            <path
              d={r.points.map(([lon, lat], i) => `${i === 0 ? "M" : "L"}${px(lon)},${py(lat)}`).join(" ")}
              fill="none"
              stroke="#4a90c2"
              strokeWidth="5"
              strokeLinecap="round"
              strokeOpacity="0.75"
            />
            <text
              x={px(r.points[2][0]) + 8}
              y={py(r.points[2][1]) - 6}
              fontSize="10.5"
              fill="#33698f"
              fontStyle="italic"
            >
              {r.name}
            </text>
          </g>
        ))}

      {layers.hotspots &&
        HOTSPOTS.map((h) => {
          const isSel = selected?.type === "hotspot" && selected.id === h.id;
          const r = 14 + h.intensity * 22;
          return (
            <g key={h.id} className="cursor-pointer" onClick={() => onPickHotspot(h.id)}>
              <circle cx={px(h.lon)} cy={py(h.lat)} r={r} fill="url(#hotspotGlow)" />
              {isSel && (
                <circle cx={px(h.lon)} cy={py(h.lat)} r={r + 6} fill="none" stroke="#c93a3a" strokeWidth="2">
                  <animate attributeName="r" values={`${r};${r + 10};${r}`} dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={px(h.lon)}
                cy={py(h.lat)}
                r={isSel ? 7 : 5.5}
                fill="#c93a3a"
                stroke="#ffffff"
                strokeWidth="2"
              />
              <text
                x={px(h.lon)}
                y={py(h.lat) + r + 14}
                textAnchor="middle"
                fontSize="11"
                fontWeight={isSel ? 700 : 500}
                fill="#7c2d20"
              >
                {h.name}
              </text>
            </g>
          );
        })}

      {layers.stations &&
        stations.map((s) => {
          const info = aqiInfo(s.aqi);
          const isSel = selected?.type === "station" && selected.id === s.id;
          return (
            <g
              key={s.id}
              className="cursor-pointer"
              onClick={() => onPickStation(s.id)}
              onMouseEnter={() => onPickStation(s.id)}
            >
              {isSel && (
                <circle cx={px(s.lon)} cy={py(s.lat)} r="15" fill={info.color} fillOpacity="0.2">
                  <animate attributeName="r" values="11;17;11" dur="2s" repeatCount="indefinite" />
                </circle>
              )}
              <circle
                cx={px(s.lon)}
                cy={py(s.lat)}
                r={isSel ? 10 : 8}
                fill={info.color}
                stroke="#ffffff"
                strokeWidth="2.5"
              />
              <text x={px(s.lon)} y={py(s.lat) + 4} textAnchor="middle" fontSize="10" fontWeight="700" fill="#ffffff">
                {s.aqi}
              </text>
              <text
                x={px(s.lon)}
                y={py(s.lat) - 13}
                textAnchor="middle"
                fontSize="11.5"
                fontWeight={isSel ? 700 : 500}
                fill="#12242e"
              >
                {s.name}
              </text>
            </g>
          );
        })}
    </svg>
  );
}

export function MapTab() {
  const stations = useMemo(() => generateStations(), []);
  const [selected, setSelected] = useState<{ type: "station" | "hotspot" | "green"; id: string } | null>({
    type: "station",
    id: stations[0].id,
  });
  const [layers, setLayers] = useState<Record<Layer, boolean>>({
    stations: true,
    hotspots: true,
    green: true,
    rivers: true,
    roads: true,
  });

  const pickStation = (id: string) => setSelected({ type: "station", id });
  const pickHotspot = (id: string) => setSelected({ type: "hotspot", id });
  const pickGreen = (id: string) => setSelected({ type: "green", id });

  const activeStation =
    selected?.type === "station" ? stations.find((s) => s.id === selected.id) : undefined;
  const activeHotspot = selected?.type === "hotspot" ? HOTSPOTS.find((h) => h.id === selected.id) : undefined;
  const activeGreen = selected?.type === "green" ? GREEN_ZONES.find((g) => g.id === selected.id) : undefined;

  const cityAqi = Math.round(stations.reduce((a, s) => a + s.aqi, 0) / stations.length);

  const toggle = (l: Layer) => setLayers((prev) => ({ ...prev, [l]: !prev[l] }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.7fr_1fr]">
        <Card className="p-6">
          <SectionTitle
            title="Kathmandu Valley Air Map"
            subtitle="Stations, pollution hotspots, green zones, rivers, and the Ring Road. Click anything for details."
          />
          <CityMap
            stations={stations}
            onPickStation={pickStation}
            onPickHotspot={pickHotspot}
            onPickGreen={pickGreen}
            selected={selected}
            layers={layers}
          />
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-mist">Layers:</span>
            {LAYER_META.map((l) => (
              <button
                key={l.id}
                onClick={() => toggle(l.id)}
                aria-pressed={layers[l.id]}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition-all ${
                  layers[l.id] ? "text-white shadow" : "bg-white text-deep-600 ring-deep-200 hover:bg-deep-50"
                }`}
                style={layers[l.id] ? { backgroundColor: l.color, boxShadow: `0 0 0 1px ${l.color}` } : undefined}
              >
                <span
                  className="inline-block h-2 w-2 rounded-full"
                  style={{ backgroundColor: layers[l.id] ? "#ffffff" : l.color }}
                />
                {l.label}
              </button>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-6">
            <SectionTitle title="Selected On Map" />
            {activeStation && (
              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-block h-3.5 w-3.5 rounded-full"
                    style={{ backgroundColor: aqiInfo(activeStation.aqi).color }}
                  />
                  <h3 className="text-lg font-semibold text-deep-900">{activeStation.name}</h3>
                </div>
                <p className="mt-1 text-xs uppercase tracking-wide text-mist">Monitoring station</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  <StatPill label="AQI" value={String(activeStation.aqi)} />
                  <StatPill label="PM2.5" value={`${activeStation.pm25} µg/m³`} />
                  <StatPill label="PM10" value={`${activeStation.pm10} µg/m³`} />
                </div>
                <p className="mt-3 rounded-xl bg-deep-50 px-4 py-3 text-sm leading-relaxed text-deep-800">
                  {aqiInfo(activeStation.aqi).advice}
                </p>
              </div>
            )}
            {activeHotspot && (
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="inline-block h-3.5 w-3.5 rounded-full bg-rose-500" />
                  <h3 className="text-lg font-semibold text-deep-900">{activeHotspot.name}</h3>
                </div>
                <p className="mt-1 text-xs uppercase tracking-wide text-mist">
                  Pollution hotspot · {activeHotspot.source}
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <StatPill
                    label="Relative PM load"
                    value={`${Math.round(activeHotspot.intensity * 100)} / 100`}
                  />
                  <StatPill
                    label="Position"
                    value={`${activeHotspot.lat.toFixed(3)}°N, ${activeHotspot.lon.toFixed(3)}°E`}
                  />
                </div>
                <p className="mt-3 rounded-xl bg-rose-50 px-4 py-3 text-sm leading-relaxed text-deep-800">
                  {activeHotspot.detail}
                </p>
              </div>
            )}
            {activeGreen && (
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="inline-block h-3.5 w-3.5 rounded-full bg-emerald-500" />
                  <h3 className="text-lg font-semibold text-deep-900">{activeGreen.name}</h3>
                </div>
                <p className="mt-1 text-xs uppercase tracking-wide text-mist">Green zone · {activeGreen.kind}</p>
                <p className="mt-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm leading-relaxed text-deep-800">
                  {activeGreen.detail}
                </p>
              </div>
            )}
            {!activeStation && !activeHotspot && !activeGreen && (
              <p className="text-sm text-mist">Click any marker or zone on the map.</p>
            )}
          </Card>

          <Card className="p-6">
            <SectionTitle title="Valley At A Glance" />
            <div className="grid grid-cols-2 gap-2">
              <StatPill label="City AQI" value={String(cityAqi)} />
              <StatPill label="Stations" value={String(stations.length)} />
              <StatPill label="Hotspots" value={String(HOTSPOTS.length)} />
              <StatPill label="Green zones" value={String(GREEN_ZONES.length)} />
            </div>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <SectionTitle title="Pollution Hotspots Explained" subtitle="Why these locations read worse than the city average." />
          <ul className="space-y-3">
            {HOTSPOTS.map((h) => (
              <li key={h.id}>
                <button
                  onClick={() => pickHotspot(h.id)}
                  className={`w-full rounded-xl px-4 py-3 text-left ring-1 transition-all ${
                    selected?.type === "hotspot" && selected.id === h.id
                      ? "bg-rose-50 ring-rose-300"
                      : "bg-deep-50 ring-deep-900/5 hover:shadow-card"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-deep-900">{h.name}</span>
                    <span className="tabular rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                      {Math.round(h.intensity * 100)}/100
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-rose-600">{h.source}</p>
                  <p className="mt-1 text-sm leading-relaxed text-deep-800">{h.detail}</p>
                </button>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Where The Air Is Cleanest" subtitle="Green zones that filter and cool the valley." />
          <ul className="space-y-3">
            {GREEN_ZONES.map((g) => (
              <li key={g.id}>
                <button
                  onClick={() => pickGreen(g.id)}
                  className={`w-full rounded-xl px-4 py-3 text-left ring-1 transition-all ${
                    selected?.type === "green" && selected.id === g.id
                      ? "bg-emerald-50 ring-emerald-300"
                      : "bg-deep-50 ring-deep-900/5 hover:shadow-card"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-deep-900">{g.name}</span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      {g.kind}
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-deep-800">{g.detail}</p>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
