import { useEffect, useState, type ReactNode } from "react";

import { ErrorView, LoadingView } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";

export type ProfileRole = "user" | "moderator" | "admin";

/**
 * Peran pengguna saat ini, dibaca dari `profiles.role`.
 *
 * Nilai tak dikenal diperlakukan sebagai `user` (deny by default), bukan
 * sebagai admin. RLS tetap menjadi penjaga utama; fungsi ini hanya untuk UI.
 */
export async function getMyRole(): Promise<ProfileRole> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Kamu harus masuk dulu.");
  }

  const { data, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error("Gagal memeriksa peran pengguna.");
  }

  if (data?.role === "admin" || data?.role === "moderator") {
    return data.role;
  }

  return "user";
}

/** Moderator dan admin boleh memakai alat moderasi. */
export function isStaff(role: ProfileRole | null): boolean {
  return role === "admin" || role === "moderator";
}

/** Membungkus layar admin. Menampilkan loading/penolakan, bukan konten. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<ProfileRole | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    getMyRole()
      .then((result) => {
        if (active) {
          setRole(result);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memeriksa akses."));
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (error) {
    return (
      <ErrorView
        message={error}
        onRetry={() => {
          setError(null);
          setRole(null);
          setReloadKey((key) => key + 1);
        }}
      />
    );
  }

  if (!role) {
    return <LoadingView message="Memeriksa akses…" />;
  }

  if (role !== "admin") {
    return (
      <ErrorView
        title="Akses ditolak"
        message="Halaman ini hanya untuk admin."
      />
    );
  }

  return <>{children}</>;
}
