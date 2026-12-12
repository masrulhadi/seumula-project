import { supabase } from "@/lib/supabase";
import { normalizeUsername } from "@/lib/username";
import type { Profile, TableUpdate } from "@/types/database";

async function currentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Kamu harus masuk dulu untuk membuka profil.");
  }

  return user.id;
}

export async function getProfile(id: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat profil.");
  }

  return data;
}

export async function getMyProfile(): Promise<Profile> {
  const userId = await currentUserId();
  const profile = await getProfile(userId);

  if (!profile) {
    throw new Error("Profil belum siap. Coba masuk ulang.");
  }

  return profile;
}

export async function updateProfile(input: {
  username?: string;
  avatar_url?: string | null;
  display_name?: string | null;
  bio?: string | null;
  is_private?: boolean;
}): Promise<Profile> {
  const userId = await currentUserId();
  const patch: TableUpdate<"profiles"> = {};

  if (input.username !== undefined) {
    patch.username = normalizeUsername(input.username);
  }

  if (input.avatar_url !== undefined) {
    patch.avatar_url = input.avatar_url;
  }

  if (input.display_name !== undefined) {
    const displayName = input.display_name?.trim() ?? "";
    patch.display_name = displayName.length > 0 ? displayName : null;
  }

  if (input.bio !== undefined) {
    const bio = input.bio?.trim() ?? "";
    patch.bio = bio.length > 0 ? bio : null;
  }

  if (input.is_private !== undefined) {
    patch.is_private = input.is_private;
  }

  if (Object.keys(patch).length === 0) {
    return getMyProfile();
  }

  const { data, error } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", userId)
    .select()
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("Username sudah dipakai. Pilih yang lain.");
    }
    if (error.code === "23514") {
      const message = error.message.toLowerCase();
      if (message.includes("bio_length")) {
        throw new Error("Bio maksimal 300 karakter.");
      }
      if (message.includes("display_name_length")) {
        throw new Error("Nama tampilan 1-60 karakter.");
      }
      throw new Error(
        "Username 3-20 karakter, hanya huruf kecil, angka, dan garis bawah.",
      );
    }
    throw new Error("Gagal menyimpan profil. Coba lagi.");
  }

  if (patch.username) {
    // Sinkronkan metadata auth agar layar lain yang membacanya tetap konsisten.
    // Profil di database sudah tersimpan, jadi kegagalan langkah ini tidak boleh
    // membuat seluruh penyimpanan terlihat gagal.
    try {
      await supabase.auth.updateUser({
        data: { username: data.username },
      });
    } catch {
      // Best-effort: metadata auth hanya salinan, sumber kebenaran tetap tabel.
    }
  }

  return data;
}
