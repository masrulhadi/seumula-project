import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { Button, EmptyState, Screen, colors, spacing } from "@/components/ui";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <Screen center edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Text style={styles.code}>404</Text>
      </View>
      <EmptyState
        icon="compass-outline"
        title="Halaman tidak ditemukan"
        description="Tautan ini mungkin sudah dipindahkan atau belum tersedia."
      />
      <Button
        title="Kembali ke Beranda"
        onPress={() => router.replace("/")}
        variant="secondary"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
    paddingTop: spacing.xl,
  },
  code: {
    fontSize: 56,
    fontWeight: "800",
    letterSpacing: -2,
    color: colors.primarySoft,
  },
});
