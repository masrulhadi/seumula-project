import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

/** Nilai `plant_catalog.category` di `supabase/schema.sql`. */
export const CATALOG_CATEGORY_ORDER = [
  "daun",
  "sukulen",
  "kaktus",
  "bunga",
  "merambat",
  "pohon",
] as const;

export type CatalogCategory = (typeof CATALOG_CATEGORY_ORDER)[number];

export type CatalogIconName = ComponentProps<
  typeof MaterialCommunityIcons
>["name"];

export type CatalogCategoryMeta = {
  label: string;
  icon: CatalogIconName;
  tint: string;
  accent: string;
  ink: string;
};

export const CATALOG_CATEGORY_META: Record<
  CatalogCategory,
  CatalogCategoryMeta
> = {
  daun: {
    label: "Daun hias",
    icon: "leaf",
    tint: "#E5F1E7",
    accent: "#2F6B4F",
    ink: "#1F4A36",
  },
  sukulen: {
    label: "Sukulen",
    icon: "sprout",
    tint: "#E2F0EC",
    accent: "#3C7A68",
    ink: "#265447",
  },
  kaktus: {
    label: "Kaktus",
    icon: "cactus",
    tint: "#F6EEDC",
    accent: "#94702F",
    ink: "#6B4F1F",
  },
  bunga: {
    label: "Bunga",
    icon: "flower-tulip",
    tint: "#F8E8EC",
    accent: "#A34E64",
    ink: "#743345",
  },
  merambat: {
    label: "Merambat",
    icon: "flower",
    tint: "#EAF2DF",
    accent: "#5B7F3A",
    ink: "#3E5A27",
  },
  pohon: {
    label: "Pohon kecil",
    icon: "tree",
    tint: "#F0E9DF",
    accent: "#77603F",
    ink: "#54432B",
  },
};

const UNKNOWN_CATEGORY: CatalogCategoryMeta = {
  label: "Tanaman hias",
  icon: "pot",
  tint: "#E8F2EA",
  accent: "#2F6B4F",
  ink: "#1F4A36",
};

export function isCatalogCategory(
  value: string | null | undefined,
): value is CatalogCategory {
  return (
    typeof value === "string" &&
    (CATALOG_CATEGORY_ORDER as readonly string[]).includes(value)
  );
}

export function categoryMeta(
  category: string | null | undefined,
): CatalogCategoryMeta {
  return isCatalogCategory(category)
    ? CATALOG_CATEGORY_META[category]
    : UNKNOWN_CATEGORY;
}

export function categoryLabel(category: string | null | undefined): string {
  return categoryMeta(category).label;
}

/** Memecah teks `common_issues` yang dipisah baris menjadi daftar poin. */
export function splitIssueList(value: string | null | undefined): string[] {
  return (value ?? "")
    .split("\n")
    .map((line) => line.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);
}

/** Variasi ikon dekoratif agar kartu tanpa foto tidak terasa seragam. */
const ARTWORK_ICONS: CatalogIconName[] = [
  "leaf",
  "sprout",
  "flower-tulip",
  "clover",
  "grass",
  "seed",
  "tree",
  "flower",
];

export function artworkIcon(
  name: string,
  category: string | null | undefined,
): CatalogIconName {
  const pool = [categoryMeta(category).icon, ...ARTWORK_ICONS];
  let hash = 0;

  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) % 100000;
  }

  return pool[hash % pool.length] ?? "leaf";
}

/** Angka stabil 0–2 untuk variasi posisi ornamen latar. */
export function artworkVariant(name: string): number {
  let hash = 0;

  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 17 + name.charCodeAt(index)) % 100000;
  }

  return hash % 3;
}
