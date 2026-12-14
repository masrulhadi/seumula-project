import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import {
  Button,
  Card,
  Input,
  LoadingView,
  Screen,
  colors,
  radius,
  spacing,
} from "@/components/ui";
import { errorMessage } from "@/lib/errors";
import { supabase } from "@/lib/supabase";
import { updatePassword } from "@/services/auth";

type Phase = "checking" | "ready" | "invalid" | "done";

type AuthParams = {
  accessToken?: string;
  refreshToken?: string;
  code?: string;
  error?: string;
};

/**
 * Ambil parameter otorisasi dari deep link.
 *
 * Supabase mengirim token di fragmen (`#access_token=...`) atau kode PKCE di
 * query (`?code=...`). Keduanya didukung agar tautan email tetap bekerja di
 * aplikasi native maupun web.
 */
function parseAuthParams(url: string | null): AuthParams {
  if (!url) {
    return {};
  }

  const hashIndex = url.indexOf("#");
  const queryIndex = url.indexOf("?");
  const start =
    hashIndex >= 0 ? hashIndex + 1 : queryIndex >= 0 ? queryIndex + 1 : -1;

  if (start < 0) {
    return {};
  }

  const params = new URLSearchParams(url.slice(start));
  const errorDescription =
    params.get("error_description") ?? params.get("error") ?? undefined;

  return {
    accessToken: params.get("access_token") ?? undefined,
    refreshToken: params.get("refresh_token") ?? undefined,
    code: params.get("code") ?? undefined,
    error: errorDescription ? decodeURIComponent(errorDescription) : undefined,
  };
}

export default function ResetPasswordScreen() {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>("checking");
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function applyUrl(url: string | null) {
      const tokens = parseAuthParams(url);

      if (tokens.error) {
        if (active) {
          setError(tokens.error);
          setPhase("invalid");
        }
        return;
      }

      try {
        if (tokens.accessToken && tokens.refreshToken) {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: tokens.accessToken,
            refresh_token: tokens.refreshToken,
          });
          if (sessionError) {
            throw sessionError;
          }
        } else if (tokens.code) {
          const { error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(tokens.code);
          if (exchangeError) {
            throw exchangeError;
          }
        }

        // Di web, klien Supabase sudah menukar token dari URL saat halaman
        // dimuat (`detectSessionInUrl`), jadi sesi mungkin sudah ada tanpa
        // parameter di atas.
        const { data } = await supabase.auth.getSession();

        if (!active) {
          return;
        }

        setPhase(data.session ? "ready" : "invalid");
      } catch (linkError) {
        if (active) {
          setError(
            errorMessage(linkError, "Tautan atur ulang tidak valid atau sudah kedaluwarsa."),
          );
          setPhase("invalid");
        }
      }
    }

    const subscription = Linking.addEventListener("url", ({ url }) => {
      void applyUrl(url);
    });

    void Linking.getInitialURL().then(applyUrl);

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (active && event === "PASSWORD_RECOVERY" && session) {
          setPhase("ready");
        }
      },
    );

    return () => {
      active = false;
      subscription.remove();
      authListener.subscription.unsubscribe();
    };
  }, []);

  async function handleSubmit() {
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi belum sama.");
      return;
    }

    setError(null);
    setIsSaving(true);

    try {
      await updatePassword(password);
      setPassword("");
      setConfirmPassword("");
      setPhase("done");
    } catch (saveError) {
      setError(errorMessage(saveError, "Gagal menyimpan kata sandi baru."));
    } finally {
      setIsSaving(false);
    }
  }

  if (phase === "checking") {
    return (
      <Screen center edges={["top", "bottom"]}>
        <LoadingView message="Memeriksa tautan atur ulang…" />
      </Screen>
    );
  }

  if (phase === "invalid") {
    return (
      <Screen center edges={["top", "bottom"]}>
        <View style={styles.brand}>
          <View style={[styles.iconBadge, styles.iconBadgeDanger]}>
            <Ionicons
              name="alert-circle-outline"
              size={28}
              color={colors.danger}
            />
          </View>
          <Text style={styles.title}>Tautan tidak berlaku</Text>
          <Text style={styles.subtitle}>
            {error ??
              "Tautan atur ulang sudah kedaluwarsa atau sudah dipakai. Minta tautan baru untuk melanjutkan."}
          </Text>
        </View>

        <Button
          title="Minta tautan baru"
          onPress={() => router.replace("/forgot-password" as Href)}
          fullWidth
        />
        <Button
          title="Kembali ke masuk"
          variant="secondary"
          onPress={() => router.replace("/login")}
          fullWidth
        />
      </Screen>
    );
  }

  if (phase === "done") {
    return (
      <Screen center edges={["top", "bottom"]}>
        <View style={styles.brand}>
          <View style={styles.iconBadge}>
            <Ionicons
              name="checkmark-circle-outline"
              size={28}
              color={colors.primary}
            />
          </View>
          <Text style={styles.title}>Kata sandi diperbarui</Text>
          <Text style={styles.subtitle}>
            Kamu sudah bisa memakai kata sandi baru untuk masuk.
          </Text>
        </View>

        <Button
          title="Lanjut ke aplikasi"
          onPress={() => router.replace("/")}
          fullWidth
        />
      </Screen>
    );
  }

  return (
    <Screen center edges={["top", "bottom"]}>
      <View style={styles.brand}>
        <View style={styles.iconBadge}>
          <Ionicons name="key-outline" size={28} color={colors.primary} />
        </View>
        <Text style={styles.eyebrow}>SEUMULA</Text>
        <Text style={styles.title}>Buat kata sandi baru</Text>
        <Text style={styles.subtitle}>
          Masukkan kata sandi baru untuk akun yang sedang dipulihkan.
        </Text>
      </View>

      <Card style={styles.form}>
        <Input
          label="Kata sandi baru"
          placeholder="Minimal 6 karakter"
          value={password}
          onChangeText={setPassword}
          isPassword
          textContentType="newPassword"
          autoComplete="new-password"
          editable={!isSaving}
        />

        <Input
          label="Ulangi kata sandi baru"
          placeholder="Ketik ulang kata sandi"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          isPassword
          textContentType="newPassword"
          autoComplete="new-password"
          editable={!isSaving}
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

        <Button
          title="Simpan kata sandi"
          onPress={() => void handleSubmit()}
          loading={isSaving}
          disabled={isSaving || !password || !confirmPassword}
          fullWidth
        />
      </Card>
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
  iconBadgeDanger: {
    backgroundColor: colors.dangerSoft,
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
});
