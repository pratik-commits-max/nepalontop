export type AqiCategory =
  | "Good"
  | "Moderate"
  | "Unhealthy (Sensitive)"
  | "Unhealthy"
  | "Very Unhealthy"
  | "Hazardous";

export interface AqiInfo {
  aqi: number;
  category: AqiCategory;
  color: string;
  advice: string;
}

const BANDS: {
  lo: number;
  hi: number;
  category: AqiCategory;
  color: string;
  advice: string;
}[] = [
  {
    lo: 0,
    hi: 50,
    category: "Good",
    color: "#3aa76d",
    advice:
      "Air quality is satisfactory — perfect for outdoor activity and open-air exercise.",
  },
  {
    lo: 51,
    hi: 100,
    category: "Moderate",
    color: "#e3c23c",
    advice:
      "Acceptable air, but unusually sensitive people should watch for symptoms on long outings.",
  },
  {
    lo: 101,
    hi: 150,
    category: "Unhealthy (Sensitive)",
    color: "#e69b3c",
    advice:
      "Children, older adults, and people with asthma or heart conditions should limit prolonged outdoor exertion.",
  },
  {
    lo: 151,
    hi: 200,
    category: "Unhealthy",
    color: "#d96448",
    advice:
      "Everyone may feel effects — reduce outdoor exertion and keep windows closed during peak hours.",
  },
  {
    lo: 201,
    hi: 300,
    category: "Very Unhealthy",
    color: "#a44ba0",
    advice:
      "Health alert: avoid outdoor activity, wear a fitted N95 outside, and run an air purifier if available.",
  },
  {
    lo: 301,
    hi: 500,
    category: "Hazardous",
    color: "#94334e",
    advice:
      "Emergency conditions. Stay indoors with sealed windows and follow official health advisories.",
  },
];

export function aqiInfo(aqi: number): AqiInfo {
  const clamped = Math.max(0, Math.min(500, Math.round(aqi)));
  const band =
    BANDS.find((b) => clamped <= b.hi) ?? BANDS[BANDS.length - 1];
  return {
    aqi: clamped,
    category: band.category,
    color: band.color,
    advice: band.advice,
  };
}

export function categoryOf(aqi: number): AqiCategory {
  return aqiInfo(aqi).category;
}

export function colorOf(aqi: number): string {
  return aqiInfo(aqi).color;
}

export const AQI_BANDS = BANDS;

/** Simple heuristic: dry-season + rush-hour pollution peaks in Kathmandu. */
export function typicalAqiFor(hour: number, month: number): number {
  const drySeason = [1, 0.95, 0.9, 0.65, 0.4, 0.25, 0.2, 0.25, 0.4, 0.6, 0.85, 1][month];
  const rush = Math.exp(-((hour - 9) ** 2) / 8) + Math.exp(-((hour - 19) ** 2) / 10);
  return Math.round((78 + 105 * drySeason + 38 * rush * drySeason) / 2);
}
