// Deterministic pseudo-random generator so sample datasets are stable
// between reloads (stand-in for live sensor / OpenAQ data).
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Station {
  id: string;
  name: string;
  lat: number;
  lon: number;
  aqi: number;
  pm25: number;
  pm10: number;
}

export const STATION_SITES: { name: string; lat: number; lon: number; base: number }[] = [
  { name: "Ratna Park", lat: 27.7048, lon: 85.3133, base: 172 },
  { name: "Kalimati", lat: 27.6939, lon: 85.3025, base: 165 },
  { name: "Thamel", lat: 27.7154, lon: 85.3123, base: 150 },
  { name: "Kirtipur", lat: 27.6785, lon: 85.2796, base: 118 },
  { name: "Bhaktapur", lat: 27.671, lon: 85.4298, base: 138 },
  { name: "Lalitpur (Patan)", lat: 27.6588, lon: 85.3247, base: 131 },
  { name: "Bouddha", lat: 27.7215, lon: 85.362, base: 143 },
  { name: "Chabahil", lat: 27.7239, lon: 85.3435, base: 156 },
];

export function generateStations(): Station[] {
  const rand = mulberry32(7712025);
  return STATION_SITES.map((s) => {
    const aqi = Math.round(s.base + (rand() - 0.5) * 26);
    const pm25 = Math.round((aqi / 2.6 + (rand() - 0.5) * 8) * 10) / 10;
    const pm10 = Math.round((pm25 * 1.7 + (rand() - 0.5) * 14) * 10) / 10;
    return { id: s.name.toLowerCase().replace(/[^a-z]+/g, "-"), name: s.name, lat: s.lat, lon: s.lon, aqi, pm25, pm10 };
  });
}

/** Hourly city AQI for the last 48 hours. */
export function generateHourlyAqi(hours = 48): { hour: number; aqi: number }[] {
  const rand = mulberry32(991827);
  const now = new Date();
  const out: { hour: number; aqi: number }[] = [];
  for (let i = hours - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 3600_000);
    const month = d.getMonth();
    const hourOfDay = d.getHours();
    const drySeason = [1, 0.95, 0.9, 0.65, 0.4, 0.25, 0.2, 0.25, 0.4, 0.6, 0.85, 1][month];
    const rush = Math.exp(-((hourOfDay - 9) ** 2) / 8) + Math.exp(-((hourOfDay - 19) ** 2) / 10);
    const aqi = Math.round(70 + 120 * drySeason + 45 * rush * drySeason + (rand() - 0.5) * 22);
    out.push({ hour: hourOfDay, aqi: Math.max(20, aqi) });
  }
  return out;
}

/** Daily city AQI for the last 30 days. */
export function generateDailyAqi(days = 30): { day: string; aqi: number }[] {
  const rand = mulberry32(4013355);
  const out: { day: string; aqi: number }[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 86400_000);
    const month = d.getMonth();
    const drySeason = [1, 0.95, 0.9, 0.65, 0.4, 0.25, 0.2, 0.25, 0.4, 0.6, 0.85, 1][month];
    const aqi = Math.round(75 + 115 * drySeason + (rand() - 0.5) * 40);
    out.push({
      day: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      aqi: Math.max(25, aqi),
    });
  }
  return out;
}

/** Cleaner-travel scoring for common Kathmandu routes/modes. */
export interface TravelOption {
  mode: string;
  emojiIcon: string;
  exposure: number; // relative PM exposure, 1 = best
  cost: string;
  time: string;
  note: string;
}

export const TRAVEL_OPTIONS: TravelOption[] = [
  {
    mode: "Walking (green routes)",
    emojiIcon: "🚶",
    exposure: 0.55,
    cost: "Free",
    time: "+10–20 min",
    note: "Use side streets away from main traffic corridors; river-side and inner-city lanes carry far less dust.",
  },
  {
    mode: "Cycling",
    emojiIcon: "🚲",
    exposure: 0.75,
    cost: "Free",
    time: "Similar to bus",
    note: "Effort raises how much air you take in — avoid main roads like Ring Road during peak hours.",
  },
  {
    mode: "Electric bus (Sajha EV)",
    emojiIcon: "🚌",
    exposure: 0.6,
    cost: "NPR 20–35",
    time: "20–40 min",
    note: "Zero tailpipe emissions and windows kept closed cut your in-cabin exposure substantially.",
  },
  {
    mode: "Motorbike (masked)",
    emojiIcon: "🛵",
    exposure: 1.35,
    cost: "Fuel",
    time: "15–25 min",
    note: "Sits directly in the exhaust plume of traffic; an N95 or better respirator is essential in dry season.",
  },
  {
    mode: "Private car",
    emojiIcon: "🚗",
    exposure: 0.85,
    cost: "High",
    time: "20–40 min",
    note: "Cabin filters help, but idling in traffic jams still exposes you at crossings and stalls.",
  },
  {
    mode: "Shared tempu / micro",
    emojiIcon: "🚐",
    exposure: 1.15,
    cost: "NPR 15–25",
    time: "25–45 min",
    note: "Older diesel fleets near the driver's cabin have the highest in-vehicle PM levels.",
  },
];

export const GREEN_ACTIONS = [
  {
    title: "Switch one trip a week to an EV bus or cycling",
    impact: "High",
    detail:
      "Transport is Kathmandu's largest source of PM2.5. One avoided motorbike trip per week removes roughly 30 kg of CO2 per year and eases roadside dust exposure for everyone.",
  },
  {
    title: "Report open waste burning",
    impact: "High",
    detail:
      "Burning plastic and household waste releases dioxins and fine PM right at street level. Every verified report helps city wardens target enforcement.",
  },
  {
    title: "Green your street: plant or adopt a tree",
    impact: "Medium",
    detail:
      "Street trees trap dust, shade asphalt, and cool neighbourhoods by 2–4°C. Wardens and community groups run planting drives every monsoon.",
  },
  {
    title: "Support car-free Sundays in your ward",
    impact: "Medium",
    detail:
      "Cities that trial weekly car-free corridors see measurable drops in roadside NO2 within months — and kids get safe streets to play on.",
  },
  {
    title: "Keep construction sites covered",
    impact: "Medium",
    detail:
      "Uncovered construction material and unpaved site roads are a top source of coarse dust (PM10). Simple mesh fencing and water spraying cut it dramatically.",
  },
  {
    title: "Improve your indoor air",
    impact: "Personal",
    detail:
      "On red days indoor air is usually 2–5× cleaner. Sealing gaps, running a HEPA purifier (or a DIY box-fan filter), and avoiding indoor incense help most.",
  },
];

export interface Hotspot {
  id: string;
  name: string;
  lat: number;
  lon: number;
  intensity: number; // 0..1 relative PM load
  source: string;
  detail: string;
}

export const HOTSPOTS: Hotspot[] = [
  {
    id: "kalanki",
    name: "Kalanki Intersection",
    lat: 27.6945,
    lon: 85.2835,
    intensity: 0.92,
    source: "Traffic + road dust",
    detail:
      "One of the valley's busiest chokepoints where Ring Road traffic funnels into the city. Constant stop-and-go idling plus an unpaved widening zone keeps PM2.5 high almost all day.",
  },
  {
    id: "ratnapark",
    name: "Ratna Park Bus Hub",
    lat: 27.7055,
    lon: 85.3145,
    intensity: 0.85,
    source: "Idling buses + congestion",
    detail:
      "Hundreds of diesel buses and micros queue here daily. Idling engines at the kerb create a concentrated exhaust zone right beside the busiest pedestrian flows.",
  },
  {
    id: "bhaktapur-kilns",
    name: "Bhaktapur Brick Belt",
    lat: 27.6625,
    lon: 85.437,
    intensity: 0.78,
    source: "Brick kilns + unpaved roads",
    detail:
      "Traditional brick kilns on the valley rim emit soot and sulphur during the dry firing season (Nov–Apr), drifting across eastern neighbourhoods.",
  },
  {
    id: "chabahil",
    name: "Chabahil–Gopikrishna Corridor",
    lat: 27.7245,
    lon: 85.3455,
    intensity: 0.7,
    source: "Construction dust",
    detail:
      "Multiple simultaneous construction sites with uncovered material piles and unpaved access roads make this stretch a PM10 hotspot, worst on dry windy afternoons.",
  },
  {
    id: "kalimati",
    name: "Kalimati Wholesale Market",
    lat: 27.6935,
    lon: 85.3035,
    intensity: 0.66,
    source: "Heavy vehicles + waste handling",
    detail:
      "Truck deliveries from before dawn resuspend dust on narrow lanes; informal waste sorting and occasional burning add to the mix near the vegetable market.",
  },
];

export interface GreenZone {
  id: string;
  name: string;
  lat: number;
  lon: number;
  radius: number; // map radius factor
  kind: string;
  detail: string;
}

export const GREEN_ZONES: GreenZone[] = [
  {
    id: "shivapuri",
    name: "Shivapuri Green Belt",
    lat: 27.765,
    lon: 85.395,
    radius: 34,
    kind: "Forest reserve",
    detail:
      "The forested northern rim acts as the valley's lungs — its vegetation filters dust and its slopes channel cool, cleaner air into the city each evening.",
  },
  {
    id: "nagarjun",
    name: "Nagarjun Forest",
    lat: 27.75,
    lon: 85.285,
    radius: 26,
    kind: "Forest reserve",
    detail:
      "A steep, forested hill on the western rim. Trees here trap particulates and provide a carbon sink for the city — protecting it from sprawl matters for air quality.",
  },
  {
    id: "godawari",
    name: "Godawari Botanical Area",
    lat: 27.6,
    lon: 85.385,
    radius: 24,
    kind: "Botanical garden",
    detail:
      "South of the valley on the Lalitpur rim, this botanical area records the valley's cleanest readings — a useful baseline for comparing urban stations.",
  },
  {
    id: "pashupati",
    name: "Pashupati River Corridor",
    lat: 27.712,
    lon: 85.35,
    radius: 14,
    kind: "Urban green corridor",
    detail:
      "Riparian trees along the Bagmati create a linear green corridor through the city. Extending these corridors is a low-cost way to cut street-level dust.",
  },
];

export const RIVERS: { id: string; name: string; points: [number, number][] }[] = [
  {
    id: "bagmati",
    name: "Bagmati River",
    points: [
      [85.42, 27.725],
      [85.38, 27.715],
      [85.35, 27.712],
      [85.33, 27.7],
      [85.31, 27.688],
      [85.29, 27.668],
      [85.26, 27.645],
    ],
  },
  {
    id: "bishnumati",
    name: "Bishnumati River",
    points: [
      [85.325, 27.755],
      [85.318, 27.73],
      [85.312, 27.708],
      [85.305, 27.688],
      [85.298, 27.672],
    ],
  },
];

export const HEALTH_TIPS: { aqiMax: number; title: string; tips: string[] }[] = [
  {
    aqiMax: 50,
    title: "Green days — enjoy the outdoors",
    tips: [
      "No precautions needed — ideal for running, sport, and outdoor classes.",
      "Great day to air out your home and wash dust off balconies.",
    ],
  },
  {
    aqiMax: 100,
    title: "Yellow days — stay aware",
    tips: [
      "Fine for most people; sensitive groups should shorten intense outdoor workouts.",
      "Keep an eye on local AQI if you have asthma and carry your inhaler.",
    ],
  },
  {
    aqiMax: 150,
    title: "Orange days — protect sensitive groups",
    tips: [
      "Children, older adults, and people with heart or lung conditions: move exercise indoors.",
      "Schools should shift sports practice inside or reschedule to early morning.",
    ],
  },
  {
    aqiMax: 200,
    title: "Red days — everyone take care",
    tips: [
      "Wear a fitted N95/KN95 outside — cloth masks do not filter PM2.5.",
      "Close windows during rush hour; ventilate at midday when levels dip.",
    ],
  },
  {
    aqiMax: 500,
    title: "Purple / maroon days — health alert",
    tips: [
      "Avoid all outdoor exertion; keep windows sealed and run purifiers on high.",
      "Watch for coughing, wheezing, or dizziness — seek care if symptoms worsen.",
      "Follow official announcements from the Department of Environment and health authorities.",
    ],
  },
];
