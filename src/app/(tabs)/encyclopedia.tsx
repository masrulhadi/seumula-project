import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { CatalogCard } from "@/components/catalog/CatalogCard";
import { FeaturedCatalogCard } from "@/components/catalog/FeaturedCatalogCard";
import {
  EmptyState,
  ErrorView,
  Input,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import {
  CATALOG_CATEGORY_META,
  CATALOG_CATEGORY_ORDER,
  categoryLabel,
  categoryMeta,
  type CatalogCategory,
} from "@/lib/catalog";
import { listCatalog } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

type CategoryFilter = CatalogCategory | "semua";

export default function EncyclopediaScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const [items, setItems] = useState<PlantCatalog[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("semua");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadCatalog = useCallback(() => {
    let active = true;
    setIsLoading(true);
    setError(null);

    listCatalog()
      .then((data) => {
        if (active) {
          setItems(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat katalog."));
        }
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useFocusEffect(loadCatalog);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();

    for (const item of items) {
      if (item.category) {
        counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
      }
    }

    return counts;
  }, [items]);

  const availableCategories = useMemo(
    () =>
      CATALOG_CATEGORY_ORDER.filter(
        (value) => (categoryCounts.get(value) ?? 0) > 0,
      ),
    [categoryCounts],
  );

  const petSafeCount = useMemo(
    () => items.filter((item) => item.pet_safe).length,
    [items],
  );

  const featured = useMemo(() => items[0] ?? null, [items]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();

    return items.filter((item) => {
      if (category !== "semua" && item.category !== category) {
        return false;
      }

      if (!term) {
        return true;
      }

      return [
        item.common_name,
        item.scientific_name,
        item.family,
        item.origin,
        item.description,
        categoryLabel(item.category),
      ].some((value) => value?.toLowerCase().includes(term));
    });
  }, [items, query, category]);

  const showFeatured =
    Boolean(featured) && category === "semua" && query.trim().length === 0;
  const listItems =
    showFeatured && featured
      ? filtered.filter((item) => item.id !== featured.id)
      : filtered;

  function resetFilters() {
    setQuery("");
    setCategory("semua");
  }

  return (
    <Screen bottomInset={tabBarSpace}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>RUJUKAN SPESIES</Text>
            <Text style={styles.title}>Ensiklopedia</Text>
          </View>
          <View style={styles.headerIcon}>
            <MaterialCommunityIcons
              name="bookshelf"
              size={24}
              color={colors.primary}
            />
          </View>
        </View>
        <Text style={styles.subtitle}>
          Panduan singkat merawat tanaman hias: cahaya, air, media tanam, dan
          masalah yang sering muncul.
        </Text>
      </View>

      <View style={styles.statStrip}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{items.length}</Text>
          <Text style={styles.statLabel}>Spesies</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{availableCategories.length}</Text>
          <Text style={styles.statLabel}>Kategori</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{petSafeCount}</Text>
          <Text style={styles.statLabel}>Aman hewan</Text>
        </View>
      </View>

      <View style={styles.searchRow}>
        <Input
          placeholder="Cari nama, famili, atau asal tanaman…"
          value={query}
          onChangeText={setQuery}
          leftIcon="search-outline"
          autoCapitalize="none"
          returnKeyType="search"
          containerStyle={styles.searchInput}
        />
        {query ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hapus pencarian"
            hitSlop={6}
            onPress={() => setQuery("")}
            style={({ pressed }) => [
              styles.clearButton,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="close" size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {isLoading ? (
        <LoadingView message="Memuat katalog…" />
      ) : error ? (
        <ErrorView message={error} onRetry={loadCatalog} />
      ) : items.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title="Katalog belum tersedia"
          description="Data katalog belum diisi. Hubungi admin untuk memuat seed katalog."
          actionLabel="Muat ulang"
          onAction={loadCatalog}
        />
      ) : (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
            style={styles.chipsScroll}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: category === "semua" }}
              onPress={() => setCategory("semua")}
              style={({ pressed }) => [
                styles.chip,
                category === "semua" && {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="grid-outline"
                size={14}
                color={
                  category === "semua" ? colors.white : colors.textMuted
                }
              />
              <Text
                style={[
                  styles.chipText,
                  category === "semua" && styles.chipTextActive,
                ]}
              >
                Semua
              </Text>
              <Text
                style={[
                  styles.chipCount,
                  category === "semua" && styles.chipCountActive,
                ]}
              >
                {items.length}
              </Text>
            </Pressable>

            {availableCategories.map((value) => {
              const meta = CATALOG_CATEGORY_META[value];
              const active = category === value;
              const count = categoryCounts.get(value) ?? 0;

              return (
                <Pressable
                  key={value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => setCategory(value)}
                  style={({ pressed }) => [
                    styles.chip,
                    active && {
                      backgroundColor: meta.tint,
                      borderColor: meta.accent,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={meta.icon}
                    size={14}
                    color={active ? meta.accent : colors.textMuted}
                  />
                  <Text
                    style={[
                      styles.chipText,
                      active && { color: meta.ink, fontWeight: "800" },
                    ]}
                  >
                    {meta.label}
                  </Text>
                  <Text
                    style={[
                      styles.chipCount,
                      active && { color: meta.accent },
                    ]}
                  >
                    {count}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {showFeatured && featured ? (
            <View style={styles.featured}>
              <FeaturedCatalogCard
                item={featured}
                onPress={() => router.push(`/catalog/${featured.id}`)}
              />
            </View>
          ) : null}

          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>
                {query || category !== "semua"
                  ? "Hasil pencarian"
                  : "Jelajahi koleksi"}
              </Text>
              <View style={styles.countPill}>
                <Text style={styles.countText}>{filtered.length}</Text>
              </View>
            </View>
            <Text style={styles.sectionHint}>
              {category !== "semua"
                ? `Kategori ${categoryMeta(category).label.toLowerCase()}`
                : "Disusun alfabetis"}
            </Text>
          </View>

          {filtered.length === 0 ? (
            <EmptyState
              icon="search-outline"
              title="Tanaman tidak ditemukan"
              description="Coba kata kunci lain atau tampilkan semua kategori."
              actionLabel="Reset filter"
              onAction={resetFilters}
            />
          ) : listItems.length > 0 ? (
            <View style={styles.list}>
              {listItems.map((item) => (
                <CatalogCard
                  key={item.id}
                  item={item}
                  onPress={() => router.push(`/catalog/${item.id}`)}
                />
              ))}
            </View>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  headerText: {
    flex: 1,
    gap: spacing.xs,
  },
  headerIcon: {
    width: 46,
    height: 46,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.lg,
    backgroundColor: colors.primarySoft,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.accent,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  statStrip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.4,
    color: colors.primary,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textSubtle,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  searchInput: {
    flex: 1,
  },
  clearButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipsScroll: {
    marginHorizontal: -20,
    marginBottom: spacing.lg,
  },
  chips: {
    gap: spacing.sm,
    paddingHorizontal: 20,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
  },
  chipTextActive: {
    color: colors.white,
  },
  chipCount: {
    fontSize: 10,
    fontWeight: "800",
    color: colors.textSubtle,
  },
  chipCountActive: {
    color: "rgba(255,255,255,0.72)",
  },
  pressed: {
    opacity: 0.72,
  },
  featured: {
    marginBottom: spacing.xl,
  },
  sectionHeader: {
    gap: 2,
    marginBottom: spacing.md,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: colors.text,
  },
  countPill: {
    minWidth: 26,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
  },
  countText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
  },
  sectionHint: {
    fontSize: 12,
    color: colors.textSubtle,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
});
