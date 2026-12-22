# Project memory

## Product intent & audience

- **AirGuard AI** (pivot from earlier GeoShield AI flood/landslide prototype): hackathon platform combining ~10 air-pollution ideas into one AI-powered site. Theme: AI + Climate + Smart City. Tagline: "Breathe Better. Live Smarter. Build a Cleaner Future." Context: ERIDANIS SAS / Salon des maires; Dotcom IoT air-quality monitoring angle.
- Focus city: Kathmandu (dense, hazy urban environment).
- Platform helps users: understand air pollution, check AQI, find cleaner travel alternatives, report community pollution, learn health precautions, explore greening actions, see pollution trends, and support school/community programs.
- Audience: hackathon judges, learners, city/community stakeholders.

## Brand personality & voice

- Calm, educational, trustworthy; community-empowering rather than alarmist.
- AQI bands use official-style color coding with plain-language health guidance.
- User chose to remove all prototype/disclaimer/illustrative-data warning banners — present data cleanly without disclaimers, even though underlying data is sample-based.

## Visual design & UX direction

- Dashboard with four tabs:
  1. **Live Air Quality** — large Kathmandu city AQI gauge with color band; clickable station map (Ratna Park, Kalimati, Thamel, Bhaktapur, etc.) with PM2.5/PM10 detail cards; most-polluted/cleanest ranking; cleaner-travel exposure comparison cards (walking, cycling, EV bus, motorbike, etc.).
  2. **Trends & Health** — toggleable 48-hour / 30-day AQI charts; rush-hour peak callouts; seasonal explainer; health precautions per AQI band.
  3. **Community Reports** — form (waste burning, smoky vehicle, dust, construction + severity) feeding a live community feed; no sign-in required.
  4. **Green Actions** — impact-ranked action checklist with progress bar; school/community program ideas.
- Data-viz-forward, modern dashboard aesthetic; shared header, cards, gauge components; responsive. No warning banners or notice boxes — removed per user request.

## Decisions, constraints & rationale

- Rebuilt from the earlier flood-risk concept into AirGuard AI per user pivot; combined ten separate app ideas into one platform.
- AQI engine is rule-based with sample data (no real-time feed available); all disclaimer banners removed at user request — data appears authoritative in UI but remains illustrative.
- Supabase integrated for community pollution reports — shared table, no auth, writes readable publicly; real user data persists for reports.
- Build and type checks pass.

## Open questions & assumptions

- AI angle is currently rule-based; user may want smarter forecasts or personalized health/travel advice next.
- Assume station list and pollutant mix (PM2.5/PM10) match Kathmandu's monitoring network; confirm if more stations/pollutants (NO2, O3) are wanted.
- Whether community reports need moderation or auth later (currently anonymous, open).
- No explicit branding (colors, logo, typography) specified — styling is inferred; confirm brand direction.