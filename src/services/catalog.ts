import { supabase } from "@/lib/supabase";
import type { PlantCatalog } from "@/types/database";

/**
 * Daftar katalog tanaman. `query` opsional mencari nama umum atau ilmiah.
 * RLS: hanya pengguna login yang boleh membaca katalog.
 */
export async function listCatalog(query?: string): Promise<PlantCatalog[]> {
  const term = query?.trim();

  let request = supabase
    .from("plant_catalog")
    .select("*")
    .order("common_name", { ascending: true });

  if (term) {
    request = request.or(
      `common_name.ilike.%${term}%,scientific_name.ilike.%${term}%`,
    );
  }

  const { data, error } = await request;

  if (error) {
    throw new Error("Gagal memuat katalog tanaman.");
  }

  return data ?? [];
}

export async function getCatalogItem(id: string): Promise<PlantCatalog> {
  const { data, error } = await supabase
    .from("plant_catalog")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error("Gagal memuat detail katalog.");
  }

  if (!data) {
    throw new Error("Tanaman katalog tidak ditemukan.");
  }

  return data;
}
