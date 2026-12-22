/*
# Create pollution_reports table (single-tenant, no auth)

1. New Tables
- `pollution_reports`
  - `id` (uuid, primary key, auto-generated)
  - `location` (text, not null) — neighbourhood or landmark of the report
  - `city` (text, not null, default 'Kathmandu') — city name
  - `category` (text, not null) — one of: waste_burning, traffic_smoke, dust, construction, factory_smoke, other
  - `severity` (text, not null) — one of: low, moderate, high
  - `description` (text) — optional free-text detail
  - `photo_url` (text) — optional evidence photo URL
  - `created_at` (timestamptz, default now())
2. Security
- Enable RLS on `pollution_reports`.
- Grant SELECT and INSERT to `anon` + `authenticated` (public, shared data — anyone can file and read reports; no update/delete exposed).
- Policies: public read; public insert restricted to safe column list, required fields present, and category/severity constrained to allowed values.
*/

CREATE TABLE IF NOT EXISTS pollution_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location text NOT NULL,
  city text NOT NULL DEFAULT 'Kathmandu',
  category text NOT NULL CHECK (category IN ('waste_burning','traffic_smoke','dust','construction','factory_smoke','other')),
  severity text NOT NULL CHECK (severity IN ('low','moderate','high')),
  description text,
  photo_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE pollution_reports ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON pollution_reports TO anon, authenticated;

DROP POLICY IF EXISTS "reports_public_read" ON pollution_reports;
CREATE POLICY "reports_public_read" ON pollution_reports
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "reports_public_insert" ON pollution_reports;
CREATE POLICY "reports_public_insert" ON pollution_reports
FOR INSERT TO anon, authenticated WITH CHECK (
  length(trim(location)) BETWEEN 1 AND 120
  AND length(coalesce(description, '')) <= 500
  AND photo_url IS NULL
  AND city = 'Kathmandu'
);
