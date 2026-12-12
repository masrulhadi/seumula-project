import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { CatalogArtwork } from "@/components/catalog/CatalogArtwork";
import {
  Button,
  ErrorView,
  LoadingView,
  Screen,
  TopBar,
  colors,
  radius,
  spacing,
  type IconName,
} from "@/components/ui";
import {
  categoryMeta,
  splitIssueList,
} from "@/lib/catalog";
import { errorMessage } from "@/lib/errors";
import { HUMIDITY_LABELS, LIGHT_LABELS } from "@/lib/labels";
import { getCatalogItem, listCatalog } from "@/services/catalog";
import type { PlantCatalog } from "@/types/database";

type CareStat = {
  icon: IconName;
  label: string;
  value: string;
};

type SectionCardProps = {
  icon: IconName;
  title: string;
  children: ReactNode;
};

function SectionCard({ icon, title, children }: SectionCardProps) {
  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionIcon}>
          <Ionicons name={icon} size={17} color={colors.primary} />
        </View>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

export default function CatalogDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const catalogId = typeof params.id === "string" ? params.id : undefined;

  const [item, setItem] = useState<PlantCatalog | null>(null);
  const [related, setRelated] = useState<PlantCatalog[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(catalogId));
  const [error, setError] = useState<string | null>(
    catalogId ? null : "Tanaman katalog tidak ditemukan.",
  );
  const [reloadKey, setReloadKey] = useState(0);
  const itemId = item?.id;
  const itemCategory = item?.category;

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

  useEffect(() => {
    if (!itemCategory || !itemId) {
      return;
    }

    let active = true;

    listCatalog()
      .then((data) => {
        if (!active) {
          return;
        }

        setRelated(
          data
            .filter(
              (candidate) =>
                candidate.category === itemCategory &&
                candidate.id !== itemId,
            )
            .slice(0, 4),
        );
      })
      .catch(() => {
        // Tanaman serupa bersifat pelengkap; kegagalan tidak mengganggu detail.
      });

    return () => {
      active = false;
    };
  }, [itemId, itemCategory]);

  function retry() {
    setIsLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }

  const meta = categoryMeta(item?.category);
  const issues = splitIssueList(item?.common_issues);
  const visibleRelated = itemCategory
    ? related.filter((candidate) => candidate.category === itemCategory)
    : [];

  const stats: CareStat[] = item
    ? [
        {
          icon: "water-outline",
          label: "Siram",
          value: `Tiap ${item.water_frequency_days} hari`,
        },
        {
          icon: "nutrition-outline",
          label: "Pupuk",
          value: `Tiap ${item.fertilizer_frequency_days} hari`,
        },
        {
          icon: "sunny-outline",
          label: "Cahaya",
          value: item.light_requirement
            ? LIGHT_LABELS[item.light_requirement] ?? item.light_requirement
            : "—",
        },
        {
          icon: "thermometer-outline",
          label: "Kelembapan",
          value: item.humidity_level
            ? HUMIDITY_LABELS[item.humidity_level] ?? item.humidity_level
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
          onRetry={catalogId ? retry : () => router.replace("/encyclopedia")}
        />
      ) : item ? (
        <View style={styles.content}>
          <View style={styles.hero}>
            <CatalogArtwork item={item} style={styles.heroArt} iconSize={92} />

            <View style={styles.heroTop}>
              <View
                style={[
                  styles.categoryPill,
                  { backgroundColor: meta.tint, borderColor: meta.accent },
                ]}
              >
                <MaterialCommunityIcons
                  name={meta.icon}
                  size={13}
                  color={meta.accent}
                />
                <Text style={[styles.categoryText, { color: meta.ink }]}>
                  {meta.label}
                </Text>
              </View>

              <View
                style={[
                  styles.petPill,
                  {
                    backgroundColor: item.pet_safe
                      ? colors.surface
                      : colors.warningSoft,
                  },
                ]}
              >
                <Ionicons
                  name={item.pet_safe ? "paw" : "alert-circle"}
                  size={13}
                  color={item.pet_safe ? colors.primary : colors.warning}
                />
                <Text
                  style={[
                    styles.petText,
                    {
                      color: item.pet_safe
                        ? colors.primary
                        : colors.warning,
                    },
                  ]}
                >
                  {item.pet_safe ? "Aman hewan" : "Perlu dijauhkan"}
                </Text>
              </View>
            </View>

            <View style={styles.referenceBadge}>
              <Ionicons
                name="book-outline"
                size={11}
                color={colors.textMuted}
              />
              <Text style={styles.referenceText}>RUJUKAN ENSIKLOPEDIA</Text>
            </View>
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.name}>{item.common_name}</Text>
            {item.scientific_name ? (
              <Text style={styles.scientific}>{item.scientific_name}</Text>
            ) : null}

            <View style={styles.metaRow}>
              {item.family ? (
                <View style={styles.metaPill}>
                  <Ionicons
                    name="flask-outline"
                    size={12}
                    color={colors.textMuted}
                  />
                  <Text style={styles.metaText}>{item.family}</Text>
                </View>
              ) : null}
              {item.origin ? (
                <View style={styles.metaPill}>
                  <Ionicons
                    name="location-outline"
                    size={12}
                    color={colors.textMuted}
                  />
                  <Text style={styles.metaText}>{item.origin}</Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={styles.statGrid}>
            {stats.map((stat) => (
              <View key={stat.label} style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Ionicons
                    name={stat.icon}
                    size={17}
                    color={colors.primary}
                  />
                </View>
                <Text style={styles.statLabel}>{stat.label}</Text>
                <Text style={styles.statValue}>{stat.value}</Text>
              </View>
            ))}
          </View>

          <View
            style={[
              styles.safetyCard,
              {
                backgroundColor: item.pet_safe
                  ? colors.primarySoft
                  : colors.warningSoft,
              },
            ]}
          >
            <Ionicons
              name={item.pet_safe ? "shield-checkmark-outline" : "warning-outline"}
              size={20}
              color={item.pet_safe ? colors.primary : colors.warning}
            />
            <View style={styles.safetyBody}>
              <Text
                style={[
                  styles.safetyTitle,
                  {
                    color: item.pet_safe ? colors.primary : colors.warning,
                  },
                ]}
              >
                {item.pet_safe
                  ? "Cenderung aman untuk hewan"
                  : "Jauhkan dari anak dan hewan peliharaan"}
              </Text>
              <Text style={styles.safetyText}>
                {item.pet_safe
                  ? "Status mengikuti daftar tanaman non-toksin ASPCA. Tetap awasi hewan dan konsultasikan ke dokter hewan bila ada reaksi."
                  : "Tanaman ini mengandung zat yang dapat mengiritasi mulut dan saluran cerna hewan. Letakkan di tempat yang tidak terjangkau."}
              </Text>
            </View>
          </View>

          {item.description ? (
            <SectionCard icon="document-text-outline" title="Tentang tanaman">
              <Text style={styles.paragraph}>{item.description}</Text>
            </SectionCard>
          ) : null}

          {item.soil_mix ? (
            <SectionCard icon="layers-outline" title="Media tanam">
              <Text style={styles.paragraph}>{item.soil_mix}</Text>
            </SectionCard>
          ) : null}

          {item.propagation ? (
            <SectionCard icon="git-branch-outline" title="Cara memperbanyak">
              <Text style={styles.paragraph}>{item.propagation}</Text>
            </SectionCard>
          ) : null}

          {issues.length > 0 ? (
            <SectionCard
              icon="alert-circle-outline"
              title="Masalah yang sering muncul"
            >
              <View style={styles.issueList}>
                {issues.map((issue, index) => (
                  <View key={`${index}-${issue}`} style={styles.issueRow}>
                    <View style={styles.issueDot} />
                    <Text style={styles.issueText}>{issue}</Text>
                  </View>
                ))}
              </View>
            </SectionCard>
          ) : null}

          {item.care_guide ? (
            <SectionCard icon="leaf-outline" title="Panduan perawatan">
              <Text style={styles.paragraph}>{item.care_guide}</Text>
            </SectionCard>
          ) : null}

          <View style={styles.noteCard}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={colors.textMuted}
            />
            <Text style={styles.noteText}>
              Ensiklopedia adalah rujukan umum, bukan diagnosis. Kondisi tiap
              tanaman bisa berbeda tergantung media, cahaya, dan kelembapan
              ruangan.
            </Text>
          </View>

          {visibleRelated.length > 0 ? (
            <View style={styles.relatedSection}>
              <Text style={styles.relatedHeading}>Tanaman serupa</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.relatedList}
                style={styles.relatedScroll}
              >
                {visibleRelated.map((candidate) => (
                  <Pressable
                    key={candidate.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Buka ${candidate.common_name}`}
                    onPress={() => router.push(`/catalog/${candidate.id}`)}
                    style={({ pressed }) => [
                      styles.relatedCard,
                      pressed && styles.pressed,
                    ]}
                  >
                    <CatalogArtwork
                      item={candidate}
                      style={styles.relatedArt}
                      iconSize={28}
                    />
                    <Text style={styles.relatedName} numberOfLines={1}>
                      {candidate.common_name}
                    </Text>
                    {candidate.scientific_name ? (
                      <Text
                        style={styles.relatedScientific}
                        numberOfLines={1}
                      >
                        {candidate.scientific_name}
                      </Text>
                    ) : null}
                    <View style={styles.relatedLink}>
                      <Text style={styles.relatedLinkText}>Lihat</Text>
                      <Ionicons
                        name="arrow-forward"
                        size={12}
                        color={colors.primary}
                      />
                    </View>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.ctaBlock}>
            <Button
              title="Tambahkan ke kebun"
              onPress={() => router.push(`/plant/new?catalog_id=${item.id}`)}
              fullWidth
            />
            <Text style={styles.ctaHint}>
              Form tanaman akan terisi otomatis dari data ensiklopedia.
            </Text>
          </View>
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
    position: "relative",
  },
  heroArt: {
    width: "100%",
    height: 252,
    borderRadius: radius.xl,
  },
  heroTop: {
    position: "absolute",
    top: spacing.md,
    left: spacing.md,
    right: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  categoryPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.3,
    textTransform: "uppercase",
  },
  petPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  petText: {
    fontSize: 10,
    fontWeight: "700",
  },
  referenceBadge: {
    position: "absolute",
    bottom: spacing.md,
    left: spacing.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: "rgba(255,255,255,0.9)",
  },
  referenceText: {
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.1,
    color: colors.textMuted,
  },
  titleBlock: {
    gap: spacing.xs,
  },
  name: {
    fontSize: 30,
    lineHeight: 36,
    fontWeight: "800",
    letterSpacing: -0.6,
    color: colors.text,
  },
  scientific: {
    fontSize: 15,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: spacing.md,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
  },
  metaText: {
    fontSize: 11,
    fontWeight: "600",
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
    gap: 3,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  statIcon: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.textSubtle,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  safetyCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
  },
  safetyBody: {
    flex: 1,
    gap: 2,
  },
  safetyTitle: {
    fontSize: 13,
    fontWeight: "800",
  },
  safetyText: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  sectionCard: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  sectionIcon: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  paragraph: {
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  issueList: {
    gap: spacing.sm,
  },
  issueRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  issueDot: {
    width: 6,
    height: 6,
    marginTop: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.warning,
  },
  issueText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
    color: colors.textMuted,
  },
  noteCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textMuted,
  },
  relatedSection: {
    gap: spacing.md,
    marginHorizontal: -20,
  },
  relatedHeading: {
    paddingHorizontal: 20,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
    color: colors.text,
  },
  relatedScroll: {
    paddingLeft: 20,
  },
  relatedList: {
    gap: spacing.md,
    paddingRight: 20,
  },
  relatedCard: {
    width: 158,
    gap: 3,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  relatedArt: {
    width: "100%",
    height: 88,
    marginBottom: spacing.xs,
  },
  relatedName: {
    fontSize: 13,
    fontWeight: "800",
    color: colors.text,
  },
  relatedScientific: {
    fontSize: 10,
    fontStyle: "italic",
    color: colors.textMuted,
  },
  relatedLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 3,
  },
  relatedLinkText: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.primary,
  },
  pressed: {
    opacity: 0.72,
  },
  ctaBlock: {
    gap: spacing.sm,
  },
  ctaHint: {
    fontSize: 12,
    lineHeight: 18,
    textAlign: "center",
    color: colors.textSubtle,
  },
});
