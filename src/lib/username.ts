/**
 * Satu aturan username untuk register, profil, dan database.
 *
 * Database menegakkan aturan yang sama lewat constraint
 * `profiles_username_format` dan indeks unik `lower(username)`
 * (lihat `supabase/schema.sql`). Jangan mengubah salah satu tanpa yang lain.
 */
export const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export const USERNAME_RULE =
  "Username 3–20 karakter, hanya huruf kecil, angka, dan garis bawah.";

/** Samakan input pengguna dengan bentuk yang disimpan database. */
export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

/** Pesan kesalahan bila username tidak valid, atau `null` bila valid. */
export function usernameError(value: string): string | null {
  return USERNAME_PATTERN.test(normalizeUsername(value))
    ? null
    : USERNAME_RULE;
}
