import { createClient } from "@supabase/supabase-js";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan " +
      "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY di file .env.local " +
      "(lihat .env.example).",
  );
}

export const supabase = createClient(url, publishableKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
