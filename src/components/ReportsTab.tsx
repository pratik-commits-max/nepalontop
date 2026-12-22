import { FormEvent, useEffect, useState } from "react";
import { PollutionReport, supabase } from "../lib/supabase";
import { Card, SectionTitle, StatPill } from "./ui";

const CATEGORIES: { id: string; label: string }[] = [
  { id: "waste_burning", label: "Waste burning" },
  { id: "traffic_smoke", label: "Smoky vehicle / traffic" },
  { id: "dust", label: "Road dust" },
  { id: "construction", label: "Construction dust" },
  { id: "factory_smoke", label: "Factory or chimney smoke" },
  { id: "other", label: "Other" },
];

const SEVERITIES: { id: string; label: string; color: string }[] = [
  { id: "low", label: "Low", color: "#3aa76d" },
  { id: "moderate", label: "Moderate", color: "#e3c23c" },
  { id: "high", label: "High", color: "#d96448" },
];

const catLabel = (id: string) => CATEGORIES.find((c) => c.id === id)?.label ?? id;
const sevColor = (id: string) => SEVERITIES.find((s) => s.id === id)?.color ?? "#5b7183";

function timeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const min = Math.floor(ms / 60000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return `${d} d ago`;
}

export function ReportsTab() {
  const [reports, setReports] = useState<PollutionReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [location, setLocation] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [severity, setSeverity] = useState(SEVERITIES[0].id);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase
        .from("pollution_reports")
        .select("id, location, city, category, severity, description, created_at")
        .order("created_at", { ascending: false })
        .limit(50);
      if (cancelled) return;
      if (error) {
        setLoadError("Could not load community reports right now.");
        setReports([]);
      } else {
        setLoadError(null);
        setReports(data ?? []);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!location.trim()) return;
    setSubmitting(true);
    setSubmitError(null);
    setSubmitted(false);
    const { data, error } = await supabase
      .from("pollution_reports")
      .insert({
        location: location.trim(),
        category,
        severity,
        description: description.trim() ? description.trim() : null,
      })
      .select("id, location, city, category, severity, description, created_at")
      .maybeSingle();
    if (error) {
      setSubmitError("Your report could not be saved. Please check the fields and try again.");
    } else if (data) {
      setReports((prev) => [data, ...prev].slice(0, 50));
      setLocation("");
      setDescription("");
      setSeverity(SEVERITIES[0].id);
      setSubmitted(true);
    }
    setSubmitting(false);
  }

  const stats = {
    total: reports.length,
    burning: reports.filter((r) => r.category === "waste_burning").length,
    high: reports.filter((r) => r.severity === "high").length,
    wards: new Set(reports.map((r) => r.location.toLowerCase().trim()).filter(Boolean)).size,
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <Card className="p-6">
        <SectionTitle
          title="Report Pollution"
          subtitle="Seen smoke, dust, or burning waste in your neighbourhood? File it here — reports are shared publicly to help communities and city wardens respond."
        />
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-deep-800">Location</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Kalimati Chowk, Ward 16"
              required
              maxLength={120}
              className="mt-1.5 w-full rounded-xl border border-deep-200 bg-white px-3.5 py-2.5 text-sm text-deep-900 outline-none transition-colors placeholder:text-mist/70 focus:border-deep-400 focus:ring-2 focus:ring-deep-200"
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium text-deep-800">What kind of pollution?</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-deep-200 bg-white px-3.5 py-2.5 text-sm text-deep-900 outline-none transition-colors focus:border-deep-400 focus:ring-2 focus:ring-deep-200"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="text-sm font-medium text-deep-800">How bad is it?</span>
            <div className="mt-1.5 flex gap-2">
              {SEVERITIES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSeverity(s.id)}
                  className={`flex-1 rounded-xl px-3 py-2 text-sm font-semibold ring-1 transition-all ${
                    severity === s.id ? "text-white shadow" : "bg-white text-deep-700 ring-deep-200 hover:bg-deep-50"
                  }`}
                  style={severity === s.id ? { backgroundColor: s.color, boxShadow: `0 0 0 1px ${s.color}` } : undefined}
                  aria-pressed={severity === s.id}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-medium text-deep-800">
              Details <span className="font-normal text-mist">(optional)</span>
            </span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="What's happening, since when, nearby landmarks…"
              className="mt-1.5 w-full resize-none rounded-xl border border-deep-200 bg-white px-3.5 py-2.5 text-sm text-deep-900 outline-none transition-colors placeholder:text-mist/70 focus:border-deep-400 focus:ring-2 focus:ring-deep-200"
            />
          </label>

          {submitError && (
            <p className="rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">{submitError}</p>
          )}
          {submitted && (
            <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
              Thank you — your report was saved and is now visible to the community below.
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !location.trim()}
            className="w-full rounded-xl bg-deep-700 px-4 py-3 text-sm font-semibold text-white shadow transition-all hover:bg-deep-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Saving…" : "Submit report"}
          </button>
        </form>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <StatPill label="Community reports" value={String(stats.total)} />
          <StatPill label="Waste burning reports" value={String(stats.burning)} />
          <StatPill label="Marked high severity" value={String(stats.high)} />
          <StatPill label="Distinct locations" value={String(stats.wards)} />
        </div>
      </Card>

      <Card className="p-6">
        <SectionTitle title="Community Feed" subtitle="The 50 most recent reports from people across the valley." />
        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-xl bg-deep-50" />
            ))}
          </div>
        ) : loadError ? (
          <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{loadError}</p>
        ) : reports.length === 0 ? (
          <p className="rounded-xl bg-deep-50 px-4 py-6 text-center text-sm text-mist">
            No reports yet — be the first to flag pollution in your area.
          </p>
        ) : (
          <ul className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
            {reports.map((r) => (
              <li key={r.id} className="rounded-xl bg-deep-50 p-4 ring-1 ring-deep-900/5">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: sevColor(r.severity) }}
                  >
                    {r.severity}
                  </span>
                  <span className="rounded-full bg-deep-200/60 px-2.5 py-0.5 text-xs font-medium text-deep-800">
                    {catLabel(r.category)}
                  </span>
                  <span className="ml-auto text-xs text-mist">{timeAgo(r.created_at)}</span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-deep-900">
                  {r.location}
                  <span className="ml-1.5 font-normal text-mist">· {r.city}</span>
                </h4>
                {r.description && (
                  <p className="mt-1 text-sm leading-relaxed text-deep-800">{r.description}</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
