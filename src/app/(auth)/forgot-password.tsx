import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { Link } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  Button,
  Card,
  Input,
  Screen,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { requestPasswordReset } from "@/services/auth";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (!email.trim()) {
      setError("Masukkan email akunmu dulu.");
      return;
    }

    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      // Di web tautan membuka halaman /reset-password; di perangkat memakai
      // skema aplikasi (seumula://). Keduanya harus terdaftar sebagai Redirect
      // URL di Supabase Dashboard.
      const redirectTo = Linking.createURL("/reset-password");
      await requestPasswordReset(email, redirectTo);
      setNotice(
        "Kalau email itu terdaftar, tautan atur ulang sudah dikirim. Periksa inbox dan folder spam.",
      );
    } catch (submitError) {
      setError(errorMessage(submitError, "Gagal mengirim tautan. Coba lagi."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen center edges={["top", "bottom"]}>
      <View style={styles.brand}>
        <View style={styles.iconBadge}>
          <Ionicons name="mail-outline" size={28} color={colors.primary} />
        </View>
        <Text style={styles.eyebrow}>SEUMULA</Text>
        <Text style={styles.title}>Lupa kata sandi?</Text>
        <Text style={styles.subtitle}>
          Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi
          baru.
        </Text>
      </View>

      <Card style={styles.form}>
        <Input
          label="Email"
          placeholder="nama@email.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          autoComplete="email"
          editable={!isSubmitting}
          returnKeyType="send"
          onSubmitEditing={() => void handleSubmit()}
        />

        {notice ? (
          <View style={styles.noticeBox}>
            <Ionicons
              name="checkmark-circle-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons
              name="alert-circle-outline"
              size={18}
              color={colors.danger}
            />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <Button
          title="Kirim tautan"
          onPress={() => void handleSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
        />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Sudah ingat?</Text>
        <Link href="/login" style={styles.link}>
          Kembali ke masuk
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: {
    alignItems: "center",
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  iconBadge: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    marginBottom: spacing.sm,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 2,
    color: colors.accent,
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.5,
    textAlign: "center",
    color: colors.text,
  },
  subtitle: {
    maxWidth: 380,
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    color: colors.textMuted,
  },
  form: {
    gap: spacing.lg,
  },
  noticeBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.primarySoft,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.primary,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: colors.danger,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  footerText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  link: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
});
