import { Ionicons } from "@expo/vector-icons";
import { Link, type Href } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, Input, Screen, colors, radius, spacing } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { signIn } from "@/services/auth";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await signIn(email, password);
      // Guard di root layout otomatis membuka tab setelah sesi aktif.
    } catch (submitError) {
      setError(errorMessage(submitError, "Gagal masuk. Coba lagi."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Screen center edges={["top", "bottom"]}>
      <View style={styles.brand}>
        <View style={styles.iconBadge}>
          <Ionicons name="leaf" size={28} color={colors.primary} />
        </View>
        <Text style={styles.eyebrow}>SEUMULA</Text>
        <Text style={styles.title}>Selamat datang kembali</Text>
        <Text style={styles.subtitle}>
          Masuk untuk melihat kebun, komunitas, dan ensiklopedia tanamanmu.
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
          returnKeyType="next"
        />

        <Input
          label="Kata sandi"
          placeholder="Kata sandi kamu"
          value={password}
          onChangeText={setPassword}
          isPassword
          textContentType="password"
          autoComplete="current-password"
          editable={!isSubmitting}
          returnKeyType="go"
          onSubmitEditing={() => void handleSubmit()}
        />

        <Link href={"/forgot-password" as Href} style={styles.forgot}>
          Lupa kata sandi?
        </Link>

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
          title="Masuk"
          onPress={() => void handleSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
        />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Belum punya akun?</Text>
        <Link href="/register" style={styles.link}>
          Daftar sekarang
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
  forgot: {
    alignSelf: "flex-end",
    marginTop: -spacing.sm,
    fontSize: 13,
    fontWeight: "700",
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
