import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Button, Card, Input, Screen, colors, radius, spacing } from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { signUp } from "@/services/auth";

const USERNAME_PATTERN = /^[a-z0-9_]{3,20}$/;

export default function RegisterScreen() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    const cleanUsername = username.trim().toLowerCase();

    if (!cleanUsername || !email.trim() || !password || !confirmPassword) {
      setError("Semua kolom wajib diisi.");
      return;
    }

    if (!USERNAME_PATTERN.test(cleanUsername)) {
      setError(
        "Username 3–20 karakter, hanya huruf kecil, angka, dan garis bawah.",
      );
      return;
    }

    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi belum sama.");
      return;
    }

    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    try {
      const result = await signUp(cleanUsername, email, password);

      if (!result.session) {
        setNotice(
          "Akun dibuat. Cek inbox email untuk konfirmasi, lalu masuk kembali.",
        );
        setPassword("");
        setConfirmPassword("");
      }
      // Bila konfirmasi email dimatikan, sesi langsung aktif dan guard
      // root layout membuka tab secara otomatis.
    } catch (submitError) {
      setError(errorMessage(submitError, "Gagal mendaftar. Coba lagi."));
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
        <Text style={styles.title}>Mulai kebunmu</Text>
        <Text style={styles.subtitle}>
          Buat akun untuk menyimpan koleksi tanaman dan berbagi di komunitas.
        </Text>
      </View>

      <Card style={styles.form}>
        <Input
          label="Username"
          placeholder="mis. sari_tanaman"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          textContentType="username"
          editable={!isSubmitting}
          hint="3–20 karakter: huruf kecil, angka, atau garis bawah."
        />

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
        />

        <Input
          label="Kata sandi"
          placeholder="Minimal 6 karakter"
          value={password}
          onChangeText={setPassword}
          isPassword
          textContentType="newPassword"
          autoComplete="new-password"
          editable={!isSubmitting}
        />

        <Input
          label="Ulangi kata sandi"
          placeholder="Ketik ulang kata sandi"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          isPassword
          textContentType="newPassword"
          autoComplete="new-password"
          editable={!isSubmitting}
          returnKeyType="go"
          onSubmitEditing={() => void handleSubmit()}
        />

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

        {notice ? (
          <View style={styles.noticeBox}>
            <Ionicons
              name="mail-outline"
              size={18}
              color={colors.primary}
            />
            <Text style={styles.noticeText}>{notice}</Text>
          </View>
        ) : null}

        <Button
          title="Daftar"
          onPress={() => void handleSubmit()}
          loading={isSubmitting}
          disabled={isSubmitting}
          fullWidth
        />
      </Card>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Sudah punya akun?</Text>
        <Link href="/login" style={styles.link}>
          Masuk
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
