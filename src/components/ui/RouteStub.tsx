import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState } from "./EmptyState";
import { Screen } from "./Screen";
import { colors, spacing } from "./theme";
import type { IconName } from "./theme";

type RouteStubProps = {
  title: string;
  owner: string;
  icon?: IconName;
  description?: string;
};

/**
 * STUB FONDASI untuk rute yang belum dibuat pemiliknya.
 * Ganti berkas rute ini dengan layar asli tanpa mengubah URL.
 */
export function RouteStub({
  title,
  owner,
  icon = "construct-outline",
  description = "Layar ini sedang disiapkan. Rute dan navigasinya sudah tersedia agar fitur lain bisa langsung mengarah ke sini.",
}: RouteStubProps) {
  const router = useRouter();

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={styles.topbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Kembali"
          hitSlop={10}
          onPress={() => {
            if (router.canGoBack()) {
              router.back();
            } else {
              router.replace("/");
            }
          }}
          style={({ pressed }) => [styles.back, pressed && styles.pressed]}
        >
          <Ionicons name="arrow-back" size={20} color={colors.primary} />
          <Text style={styles.backLabel}>Kembali</Text>
        </Pressable>
        <Text style={styles.topTitle} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <EmptyState
        icon={icon}
        title={title}
        description={`${description}\n\nPemilik fitur: ${owner}.`}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingBottom: spacing.lg,
  },
  back: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    paddingRight: spacing.sm,
  },
  pressed: {
    opacity: 0.6,
  },
  backLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
  topTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    textAlign: "right",
    color: colors.text,
  },
});
