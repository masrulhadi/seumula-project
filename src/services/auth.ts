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

/**
 * Kirim tautan atur ulang kata sandi.
 *
 * Supabase tidak memberi tahu apakah email terdaftar atau tidak (mencegah
 * penebakan akun), jadi fungsi ini juga tidak membedakannya. Yang dilempar
 * hanya kesalahan yang bisa ditindaklanjuti pengguna: batas percobaan dan
 * koneksi.
 */
export async function requestPasswordReset(
  email: string,
  redirectTo: string,
): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo,
  });

  if (!error) {
    return;
  }

  const message = error.message.toLowerCase();

  if (message.includes("security purposes") || message.includes("rate limit")) {
    throw new Error(
      "Terlalu banyak permintaan. Tunggu sebentar sebelum mencoba lagi.",
    );
  }
  if (message.includes("network") || message.includes("fetch")) {
    throw new Error("Tidak bisa menghubungi server. Periksa koneksi internet.");
  }
  if (message.includes("invalid email") || message.includes("unable to validate email")) {
    throw new Error("Format email tidak valid.");
  }

  // Alasan lain (mis. email tidak terdaftar) sengaja tidak dibedakan.
}

/** Simpan kata sandi baru untuk sesi pemulihan/pengguna yang sedang masuk. */
export async function updatePassword(password: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password });

  if (!error) {
    return;
  }

  const message = error.message.toLowerCase();

  if (message.includes("should be at least")) {
    throw new Error("Kata sandi terlalu pendek. Gunakan minimal 6 karakter.");
  }
  if (message.includes("should be different") || message.includes("same password")) {
    throw new Error("Kata sandi baru harus berbeda dari yang lama.");
  }
  if (message.includes("network") || message.includes("fetch")) {
    throw new Error("Tidak bisa menghubungi server. Periksa koneksi internet.");
  }

  throw new Error("Gagal menyimpan kata sandi baru. Coba lagi.");
}
