import { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl bg-white shadow-card ring-1 ring-deep-900/5 ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-4">
      <h2 className="text-lg font-semibold tracking-tight text-deep-900">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-mist">{subtitle}</p>}
    </div>
  );
}

export function Slider({
  label,
  unit,
  min,
  max,
  step = 1,
  value,
  onChange,
  hint,
}: {
  label: string;
  unit: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (v: number) => void;
  hint?: string;
}) {
  return (
    <label className="block select-none">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-deep-800">{label}</span>
        <span className="tabular text-sm font-semibold text-deep-600">
          {value.toLocaleString(undefined, { maximumFractionDigits: 1 })}
          <span className="ml-1 text-xs font-normal text-mist">{unit}</span>
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-deep-100 accent-deep-500
                   [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none
                   [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-deep-600
                   [&::-webkit-slider-thumb]:shadow [&::-webkit-slider-thumb]:transition-transform
                   hover:[&::-webkit-slider-thumb]:scale-110"
      />
      {hint && <p className="mt-1 text-xs text-mist">{hint}</p>}
    </label>
  );
}

export function StatPill({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-deep-50 px-3 py-2">
      <div className="text-xs text-mist">{label}</div>
      <div className="tabular text-sm font-semibold text-deep-800">{value}</div>
    </div>
  );
}
