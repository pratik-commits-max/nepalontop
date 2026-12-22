import { useState } from "react";
import { GREEN_ACTIONS } from "../lib/airData";
import { Card, SectionTitle } from "./ui";

const IMPACT_COLORS: Record<string, string> = {
  High: "#3aa76d",
  Medium: "#e3c23c",
  Personal: "#3d7d92",
};

export function ActionsTab() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const doneCount = Object.values(done).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <SectionTitle
          title="Make Your City Greener"
          subtitle="Concrete actions ranked by impact. Tick them off as you adopt them — progress is tracked for this session."
        />
        <div className="mb-5">
          <div className="mb-1.5 flex items-baseline justify-between text-sm">
            <span className="font-medium text-deep-800">Your action plan</span>
            <span className="tabular text-mist">
              {doneCount} of {GREEN_ACTIONS.length} adopted
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-deep-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${(doneCount / GREEN_ACTIONS.length) * 100}%` }}
            />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {GREEN_ACTIONS.map((a) => {
            const isDone = !!done[a.title];
            const color = IMPACT_COLORS[a.impact] ?? "#5b7183";
            return (
              <button
                key={a.title}
                onClick={() => setDone((p) => ({ ...p, [a.title]: !p[a.title] }))}
                className={`rounded-xl p-4 text-left ring-1 transition-all ${
                  isDone ? "bg-emerald-50 ring-emerald-300" : "bg-deep-50 ring-deep-900/5 hover:shadow-card"
                }`}
                aria-pressed={isDone}
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className={`font-semibold ${isDone ? "text-emerald-800" : "text-deep-900"}`}>{a.title}</h4>
                  <span className="flex items-center gap-2">
                    <span
                      className="shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold"
                      style={{ backgroundColor: `${color}22`, color }}
                    >
                      {a.impact} impact
                    </span>
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors ${
                        isDone ? "border-emerald-500 bg-emerald-500 text-white" : "border-deep-300 text-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      ✓
                    </span>
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-deep-800">{a.detail}</p>
              </button>
            );
          })}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <SectionTitle title="For Schools & Community Groups" subtitle="Ready-to-run programmes for cleaner air." />
          <ul className="space-y-3 text-sm leading-relaxed text-deep-800">
            <li className="rounded-xl bg-deep-50 p-4">
              <strong className="font-semibold text-deep-900">Air quality monitor club.</strong> Students track the
              daily AQI on this dashboard each morning and post the colour of the day at the school gate — red days
              mean sports move indoors.
            </li>
            <li className="rounded-xl bg-deep-50 p-4">
              <strong className="font-semibold text-deep-900">Walking school bus on green routes.</strong> Groups of
              students walk together on quieter side streets instead of being dropped by car on main roads.
            </li>
            <li className="rounded-xl bg-deep-50 p-4">
              <strong className="font-semibold text-deep-900">Community mapping day.</strong> Use the report tool
              above during a neighbourhood walk to map burning spots, dusty intersections, and idling zones, then
              present the map to your ward office.
            </li>
            <li className="rounded-xl bg-deep-50 p-4">
              <strong className="font-semibold text-deep-900">Plant-a-street campaign.</strong> Adopt the trees on
              one street: watering, mulching, and counting them keeps urban green cover alive where it matters most.
            </li>
          </ul>
        </Card>

        <Card className="p-6">
          <SectionTitle title="Why Kathmandu's Air Needs This" subtitle="The big picture behind the dashboard." />
          <p className="text-sm leading-relaxed text-deep-800">
            Kathmandu's bowl-shaped valley traps pollution, especially in the dry winter when temperature
            inversions act like a lid. Road traffic, unpaved roads, brick kilns, and open waste burning add
            fine particles (PM2.5) that slip deep into the lungs and bloodstream.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-deep-800">
            The upside: every source is human-made, so every source can be reduced. Cities that paired cleaner
            vehicles with enforced burning bans and greener streets have cut their PM2.5 by a third within a
            decade — and the same playbook applies here.
          </p>
        </Card>
      </div>
    </div>
  );
}
