import { errorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import {
  cancelPlantNotifications,
  syncNotifications,
} from "@/services/notifications";
import type { TableUpdate, UserPlant } from "@/types/database";

export type CreatePlantInput = {
  nickname: string;
  species_name?: string | null;
  location_type?: "terang" | "teduh" | null;
  photo_url?: string | null;
  catalog_id?: string | null;
};

export type UpdatePlantInput = Partial<CreatePlantInput>;

async function currentUserId(): Promise<string> {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("Kamu harus masuk dulu untuk mengelola kebun.");
  }

  return user.id;
}

export async function listMyPlants(): Promise<UserPlant[]> {
  const userId = await currentUserId();

  const { data, error } = await supabase
    .from("user_plants")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Gagal memuat daftar tanaman.");
  }

  return data ?? [];
}

export async function listPlantsByUser(
  userId: string,
): Promise<UserPlant[]> {
  const { data, error } = await supabase
    .from("user_plants")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Gagal memuat tanaman pengguna.");
  }

  return data ?? [];
}

export async function getPlant(id: string): Promise<UserPlant> {
  const { data, error } = await supabase
    .from("user_plants")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat tanaman.");
  }

  if (!data) {
    throw new Error("Tanaman tidak ditemukan.");
  }

  return data;
}

export async function createPlant(input: CreatePlantInput): Promise<UserPlant> {
  // Tanaman + dua jadwal awalnya dibuat dalam satu transaksi di database
  // (RPC `create_plant_with_schedules`), sehingga tidak ada tanaman tanpa
  // jadwal bila salah satu langkah gagal.
  const { data, error } = await supabase
    .rpc("create_plant_with_schedules", {
      p_nickname: input.nickname.trim(),
      p_species_name: input.species_name?.trim() || null,
      p_location_type: input.location_type ?? null,
      p_photo_url: input.photo_url ?? null,
      p_catalog_id: input.catalog_id ?? null,
    })
    .single();

  if (error) {
    throw new Error("Gagal menyimpan tanaman. Coba lagi.");
  }

  try {
    await syncNotifications();
  } catch {
    // Notifikasi tidak boleh menggagalkan penyimpanan tanaman.
  }

  return data;
}

export async function updatePlant(
  id: string,
  input: UpdatePlantInput,
): Promise<UserPlant> {
  const userId = await currentUserId();

  const update: TableUpdate<"user_plants"> = {
    ...(input.nickname !== undefined
      ? { nickname: input.nickname.trim() }
      : {}),
    ...(input.species_name !== undefined
      ? { species_name: input.species_name?.trim() || null }
      : {}),
    ...(input.location_type !== undefined
      ? { location_type: input.location_type }
      : {}),
    ...(input.photo_url !== undefined
      ? { photo_url: input.photo_url }
      : {}),
    ...(input.catalog_id !== undefined
      ? { catalog_id: input.catalog_id }
      : {}),
  };

  const { data, error } = await supabase
    .from("user_plants")
    .update(update)
    .eq("id", id)
    .eq("user_id", userId)
    .select()
    .single();

  if (error) {
    throw new Error("Gagal mengubah tanaman. Coba lagi.");
  }

  return data;
}

export async function deletePlant(id: string): Promise<void> {
  const userId = await currentUserId();

  const { error } = await supabase
    .from("user_plants")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);

  if (error) {
    throw new Error("Gagal menghapus tanaman. Coba lagi.");
  }

  await cancelPlantNotifications(id);
}

export function plantErrorMessage(error: unknown): string {
  return errorMessage(error, "Gagal memproses tanaman.");
}
