import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";
import "react-native-url-polyfill/auto";

import type { Database } from "@/types/database";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    "Supabase belum dikonfigurasi. Isi EXPO_PUBLIC_SUPABASE_URL dan " +
      "EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY di file .env.local " +
      "(lihat .env.example).",
  );
}

/**
 * Satu klien Supabase untuk seluruh aplikasi.
 *
 * `persistSession: true` membuat sesi tetap hidup setelah aplikasi ditutup
 * (F1.1). Di web, AsyncStorage memakai localStorage; di perangkat memakai
 * penyimpanan native.
 */
export const supabase = createClient<Database>(url, publishableKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: Platform.OS === "web",
  },
});

// Supabase hanya boleh memperbarui token saat aplikasi aktif. Di web,
// penanganan dilakukan oleh `autoRefreshToken`.
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
