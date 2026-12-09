/** Ubah error apa pun menjadi pesan yang aman ditampilkan. */
export function errorMessage(
  error: unknown,
  fallback = "Terjadi kesalahan. Coba lagi.",
): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  if (typeof error === "string" && error.trim()) {
    return error;
  }

  return fallback;
}
