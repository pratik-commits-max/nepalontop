import { useState } from "react";
import { LiveTab } from "./components/LiveTab";
import { TrendsTab } from "./components/TrendsTab";
import { ReportsTab } from "./components/ReportsTab";
import { ActionsTab } from "./components/ActionsTab";
import { MapTab } from "./components/CityMapTab";

const TABS = [
  { id: "live", label: "Live Air Quality" },
  { id: "map", label: "City Map" },
  { id: "trends", label: "Trends & Health" },
  { id: "reports", label: "Community Reports" },
  { id: "actions", label: "Green Actions" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function App() {
  const [tab, setTab] = useState<TabId>("live");

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-deep-900/10 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 9.5h9a3 3 0 1 0-3-3M4 14h13a2.5 2.5 0 1 1-2.5 2.5M4 18.5h7"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight tracking-tight text-deep-950">
                AirGuard AI
              </h1>
              <p className="text-xs leading-tight text-mist">
                Breathe Better. Live Smarter. Build a Cleaner Future.
              </p>
            </div>
          </div>
          <nav className="ml-auto flex flex-wrap gap-1 rounded-xl bg-deep-50 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors sm:px-4 ${
                  tab === t.id
                    ? "bg-emerald-600 text-white shadow"
                    : "text-deep-700 hover:bg-deep-100"
                }`}
                aria-current={tab === t.id ? "page" : undefined}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {tab === "live" && <LiveTab />}
        {tab === "map" && <MapTab />}
        {tab === "trends" && <TrendsTab />}
        {tab === "reports" && <ReportsTab />}
        {tab === "actions" && <ActionsTab />}
      </main>

      <footer className="border-t border-deep-900/10 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center text-xs leading-relaxed text-mist sm:px-6">
          AirGuard AI — an AI + Climate + Smart City hackathon platform helping people understand air pollution,
          choose cleaner travel, report pollution, and take action for greener cities.
        </div>
      </footer>
    </div>
  );
}
