import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { CatalogCard } from "@/components/catalog/CatalogCard";
import {
  EmptyState,
  ErrorView,
  Input,
  LoadingView,
  Screen,
  useFloatingTabBarSpace,
  colors,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { listCatalog } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

export default function EncyclopediaScreen() {
  const router = useRouter();
  const tabBarSpace = useFloatingTabBarSpace();
  const [items, setItems] = useState<PlantCatalog[]>([]);
  const [query, setQuery] = useState("");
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

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) {
      return items;
    }

    return items.filter(
      (item) =>
        item.common_name.toLowerCase().includes(term) ||
        (item.scientific_name ?? "").toLowerCase().includes(term),
    );
  }, [items, query]);

  return (
    <Screen bottomInset={tabBarSpace}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>ENSIKLOPEDI</Text>
        <Text style={styles.title}>Ensiklopedia</Text>
        <Text style={styles.subtitle}>
          Rujukan kebutuhan cahaya, air, dan pupuk untuk tanaman hias populer.
        </Text>
      </View>

      <View style={styles.search}>
        <Input
          placeholder="Cari nama tanaman…"
          value={query}
          onChangeText={setQuery}
          leftIcon="search-outline"
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>

      {isLoading ? (
        <LoadingView message="Memuat katalog…" />
      ) : error ? (
        <ErrorView message={error} onRetry={loadCatalog} />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="book-outline"
          title={query ? "Tanaman tidak ditemukan" : "Katalog belum tersedia"}
          description={
            query
              ? "Coba kata kunci lain, atau cari dengan nama ilmiahnya."
              : "Data katalog belum diisi. Hubungi admin untuk memuat seed katalog."
          }
          actionLabel={query ? "Hapus pencarian" : undefined}
          onAction={query ? () => setQuery("") : undefined}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((item) => (
            <CatalogCard
              key={item.id}
              item={item}
              onPress={() => router.push(`/catalog/${item.id}`)}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.accent,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
  },
  search: {
    paddingBottom: spacing.lg,
  },
  list: {
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
});
