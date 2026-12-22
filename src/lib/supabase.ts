import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase = createClient(url ?? "", anonKey ?? "");

export interface PollutionReport {
  id: string;
  location: string;
  city: string;
  category: string;
  severity: string;
  description: string | null;
  created_at: string;
}
