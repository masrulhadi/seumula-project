import { supabase } from "@/lib/supabase";
import { normalizeUsername } from "@/lib/username";

function mapAuthError(message: string): string {
  const normalized = message.toLowerCase();

  if (normalized.includes("invalid login credentials")) {
    return "Email atau kata sandi salah.";
  }
  if (normalized.includes("email not confirmed")) {
    return "Email belum dikonfirmasi. Buka tautan konfirmasi di inbox kamu.";
  }
  if (normalized.includes("user already registered")) {
    return "Email ini sudah terdaftar. Coba masuk.";
  }
  if (normalized.includes("password should be at least")) {
    return "Kata sandi terlalu pendek. Gunakan minimal 6 karakter.";
  }
  if (normalized.includes("duplicate key") || normalized.includes("database error saving new user")) {
    return "Username mungkin sudah dipakai. Coba username lain.";
  }
  if (normalized.includes("unable to validate email") || normalized.includes("invalid email")) {
    return "Format email tidak valid.";
  }
  if (normalized.includes("network") || normalized.includes("fetch")) {
    return "Tidak bisa menghubungi server. Periksa koneksi internet.";
  }

  return "Gagal memproses permintaan. Coba lagi.";
}

export async function signUp(
  username: string,
  email: string,
  password: string,
) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { username: normalizeUsername(username) },
    },
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(mapAuthError(error.message));
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error("Gagal keluar. Periksa koneksi lalu coba lagi.");
  }
}
