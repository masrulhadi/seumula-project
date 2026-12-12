import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { CatalogArtwork } from "@/components/catalog/CatalogArtwork";
import {
  Button,
  Card,
  ErrorView,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
  type IconName,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { getCatalogItem } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

type CareStat = {
  icon: IconName;
  label: string;
  value: string;
};

const LIGHT_SHORT: Record<string, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  terang: "Terang",
};

const LIGHT_ICONS: Record<string, IconName> = {
  rendah: "moon-outline",
  sedang: "partly-sunny-outline",
  terang: "sunny-outline",
};

const HUMIDITY_SHORT: Record<string, string> = {
  rendah: "Rendah",
  sedang: "Sedang",
  tinggi: "Tinggi",
};

type SectionHeaderProps = {
  icon: IconName;
  title: string;
};

function SectionHeader({ icon, title }: SectionHeaderProps) {
  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={15} color={colors.primary} />
      </View>
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
  );
}

type InfoRowProps = {
  icon: IconName;
  label: string;
  value: string;
};

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={15} color={colors.accent} />
      </View>
      <View style={styles.infoBody}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

export default function CatalogDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const catalogId = typeof params.id === "string" ? params.id : undefined;

  const [item, setItem] = useState<PlantCatalog | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(catalogId));
  const [error, setError] = useState<string | null>(
    catalogId ? null : "Tanaman katalog tidak ditemukan.",
  );
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!catalogId) {
      return;
    }

    let active = true;

    getCatalogItem(catalogId)
      .then((data) => {
        if (active) {
          setItem(data);
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(errorMessage(loadError, "Gagal memuat detail katalog."));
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
  }, [catalogId, reloadKey]);

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const stats: CareStat[] = item
    ? [
        {
          icon: "water-outline",
          label: "Siram",
          value: `${item.water_frequency_days} hari sekali`,
        },
        {
          icon: "nutrition-outline",
          label: "Pupuk",
          value: `${item.fertilizer_frequency_days} hari sekali`,
        },
        {
          icon: item.light_requirement
            ? LIGHT_ICONS[item.light_requirement] ?? "sunny-outline"
            : "sunny-outline",
          label: "Cahaya",
          value: item.light_requirement
            ? LIGHT_SHORT[item.light_requirement] ?? item.light_requirement
            : "—",
        },
        {
          icon: "thermometer-outline",
          label: "Kelembapan",
          value: item.humidity_level
            ? HUMIDITY_SHORT[item.humidity_level] ?? item.humidity_level
            : "—",
        },
      ]
    : [];

  return (
    <Screen edges={["top", "bottom"]}>
      <TopBar
        title={item?.common_name ?? "Detail Katalog"}
        subtitle={item?.scientific_name ?? undefined}
        backTo="/encyclopedia"
      />

      {isLoading ? (
        <LoadingView message="Memuat detail katalog…" />
      ) : error && !item ? (
        <ErrorView
          message={error}
          onRetry={
            catalogId ? retry : () => router.replace("/encyclopedia")
          }
        />
      ) : item ? (
        <View style={styles.content}>
          <View style={styles.hero}>
            <CatalogArtwork
              item={item}
              style={styles.heroArt}
              iconSize={64}
              showLightBadge={false}
            />

            <View style={styles.referencePill}>
              <Ionicons name="book" size={11} color={colors.primary} />
              <Text style={styles.referenceText}>Referensi</Text>
            </View>

            <View
              style={[
                styles.petPill,
                item.pet_safe ? styles.petPillSafe : styles.petPillWarning,
              ]}
            >
              <Ionicons
                name={item.pet_safe ? "paw" : "warning"}
                size={13}
                color={item.pet_safe ? colors.primary : colors.warning}
              />
              <Text
                style={[
                  styles.petPillText,
                  {
                    color: item.pet_safe ? colors.primary : colors.warning,
                  },
                ]}
              >
                {item.pet_safe ? "Aman untuk hewan" : "Jauhkan dari hewan"}
              </Text>
            </View>
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.name}>{item.common_name}</Text>
            {item.scientific_name ? (
              <Text style={styles.scientific}>{item.scientific_name}</Text>
            ) : null}
          </View>

          <View style={styles.statGrid}>
            {stats.map((stat) => (
              <Card key={stat.label} tone="muted" style={styles.statCard}>
                <Ionicons name={stat.icon} size={19} color={colors.primary} />
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
              </Card>
            ))}
          </View>

          {item.description || item.family || item.origin ? (
            <Card style={styles.card}>
              <SectionHeader
                icon="information-circle-outline"
                title="Tentang tanaman"
              />
              {item.description ? (
                <Text style={styles.paragraph}>{item.description}</Text>
              ) : null}
              {item.family ? (
                <InfoRow
                  icon="leaf-outline"
                  label="Famili"
                  value={item.family}
                />
              ) : null}
              {item.origin ? (
                <InfoRow
                  icon="globe-outline"
                  label="Asal"
                  value={item.origin}
                />
              ) : null}
            </Card>
          ) : null}

          {item.care_guide ? (
            <Card style={styles.card}>
              <SectionHeader icon="leaf-outline" title="Panduan perawatan" />
              <Text style={styles.paragraph}>{item.care_guide}</Text>
            </Card>
          ) : null}

          {item.soil_mix || item.propagation ? (
            <Card style={styles.card}>
              <SectionHeader
                icon="flower-outline"
                title="Menanam & memperbanyak"
              />
              {item.soil_mix ? (
                <InfoRow
                  icon="layers-outline"
                  label="Media tanam"
                  value={item.soil_mix}
                />
              ) : null}
              {item.propagation ? (
                <InfoRow
                  icon="git-branch-outline"
                  label="Perbanyakan"
                  value={item.propagation}
                />
              ) : null}
            </Card>
          ) : null}

          {item.common_issues ? (
            <Card style={styles.card}>
              <SectionHeader icon="bug-outline" title="Masalah umum" />
              <Text style={styles.paragraph}>{item.common_issues}</Text>
            </Card>
          ) : null}

          <Card tone="muted">
            <View style={styles.noteRow}>
              <Ionicons
                name="information-circle-outline"
                size={18}
                color={colors.textMuted}
              />
              <Text style={styles.noteText}>
                Panduan ini bersifat umum, bukan diagnosis. Status hewan
                peliharaan mengikuti daftar ASPCA; tetap awasi hewan dan
                konsultasikan ke dokter hewan bila ragu.
              </Text>
            </View>
          </Card>

          <Button
            title="Tambahkan ke Kebun Saya"
            onPress={() => router.push(`/plant/new?catalog_id=${item.id}`)}
            fullWidth
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
    paddingBottom: spacing.xl,
  },
  hero: {
    overflow: "hidden",
    borderRadius: radius.xl,
  },
  heroArt: {
    width: "100%",
    height: 228,
    borderRadius: radius.xl,
  },
  referencePill: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
  },
  referenceText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.primary,
  },
  petPill: {
    position: "absolute",
    left: spacing.md,
    bottom: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  petPillSafe: {
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderColor: colors.primarySoft,
  },
  petPillWarning: {
    backgroundColor: "rgba(251, 242, 226, 0.96)",
    borderColor: "rgba(169, 118, 42, 0.25)",
  },
  petPillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  titleBlock: {
    gap: 3,
  },
  name: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: colors.text,
  },
  scientific: {
    fontSize: 15,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  statGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: "45%",
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textMuted,
  },
  statValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  card: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.md,
  },
  infoIcon: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  infoBody: {
    flex: 1,
    gap: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textSubtle,
  },
  infoValue: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.text,
  },
  noteRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
});
