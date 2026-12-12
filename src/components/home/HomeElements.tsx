import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { createContext, useContext, type PropsWithChildren } from "react";
import {
  ActivityIndicator, Pressable, StyleSheet, Text, View,
  type TextProps,
} from "react-native";

import type { IconName } from "@/components/ui/theme";
import { homeColors as c, homeStyles as s } from "./homeTheme";

const FontsReady = createContext(false);

export function HomeFonts({ children }: PropsWithChildren) {
  const [loaded] = useFonts([
    { fontFamily: "HomeDMSans", fontDefinitions: [{ path: require("@/assets/fonts/home/DMSans.ttf") }] },
    { fontFamily: "HomeSpaceGrotesk", fontDefinitions: [{ path: require("@/assets/fonts/home/SpaceGrotesk.ttf") }] },
  ]);
  return <FontsReady.Provider value={loaded}>{children}</FontsReady.Provider>;
}

type TextVariant = "body" | "caption" | "label" | "title" | "display" | "number";

export function HomeText({ variant = "body", tone = "text", style, ...props }: TextProps & {
  variant?: TextVariant;
  tone?: keyof typeof c;
}) {
  const loaded = useContext(FontsReady);
  const heading = ["title", "display", "number"].includes(variant);
  return (
    <Text {...props} style={[
      styles[variant],
      { color: c[tone], fontFamily: loaded ? (heading ? "HomeSpaceGrotesk" : "HomeDMSans") : undefined },
      style,
    ]} />
  );
}

export function HomePill({ label, tone = "green", icon }: {
  label: string;
  tone?: "green" | "danger" | "amber" | "neutral";
  icon?: IconName;
}) {
  const color = tone === "neutral" ? c.body : c[tone];
  const backgroundColor = { green: c.lime, danger: c.dangerSoft, amber: c.amberSoft, neutral: c.inset }[tone];
  return (
    <View style={[styles.pill, { backgroundColor }]}>
      {icon ? <Ionicons name={icon} size={13} color={color} /> : null}
      <HomeText variant="label" style={{ color }}>{label}</HomeText>
    </View>
  );
}

export function HomeButton({ label, icon, onPress, secondary = false, busy = false, disabled = false }: {
  label: string;
  icon?: IconName;
  onPress: () => void;
  secondary?: boolean;
  busy?: boolean;
  disabled?: boolean;
}) {
  const color = secondary ? c.green : c.surface;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: busy || disabled, busy }}
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: secondary ? c.lime : c.dark }, pressed && s.pressed, disabled && styles.disabled]}
    >
      {busy ? <ActivityIndicator size="small" color={color} /> : icon ? <Ionicons name={icon} size={17} color={color} /> : null}
      <HomeText style={[styles.buttonLabel, { color }]}>{label}</HomeText>
    </Pressable>
  );
}

export function HomeHeading({ title, subtitle, action, onPress }: {
  title: string;
  subtitle?: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={s.row}>
      <View style={s.grow}>
        <HomeText variant="title" accessibilityRole="header">{title}</HomeText>
        {subtitle ? <HomeText variant="caption" tone="green">{subtitle}</HomeText> : null}
      </View>
      {action && onPress ? (
        <Pressable accessibilityRole="button" accessibilityLabel={action} onPress={onPress} style={({ pressed }) => [styles.textButton, pressed && s.pressed]}>
          <HomeText variant="label" tone="green">{action}</HomeText>
          <Ionicons name="arrow-forward" size={15} color={c.green} />
        </Pressable>
      ) : null}
    </View>
  );
}

export function HomeState({ loading, error, title, description, action, onPress }: {
  loading?: boolean;
  error?: string | null;
  title: string;
  description?: string;
  action?: string;
  onPress?: () => void;
}) {
  return (
    <View style={[s.card, styles.state]} accessibilityLiveRegion="polite">
      <View style={[styles.stateIcon, error ? { backgroundColor: c.dangerSoft } : null]}>
        {loading ? <ActivityIndicator color={c.green} /> : <Ionicons name={error ? "cloud-offline-outline" : "leaf-outline"} size={24} color={error ? c.danger : c.green} />}
      </View>
      <HomeText style={styles.stateTitle}>{loading ? "Sedang memuat…" : error ? "Belum berhasil dimuat" : title}</HomeText>
      <HomeText tone="body" style={styles.center}>{error || description || "Data akan muncul di sini setelah siap."}</HomeText>
      {!loading && onPress ? <HomeButton secondary label={error ? "Coba lagi" : action || "Lihat selengkapnya"} icon={error ? "refresh-outline" : "arrow-forward"} onPress={onPress} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  body: { fontSize: 14, lineHeight: 22 },
  caption: { fontSize: 12, lineHeight: 18 },
  label: { fontSize: 12, lineHeight: 17, fontWeight: "600", letterSpacing: 0.2 },
  title: { fontSize: 20, lineHeight: 28, fontWeight: "500", letterSpacing: -0.5 },
  display: { fontSize: 28, lineHeight: 36, fontWeight: "600", letterSpacing: -0.7 },
  number: { fontSize: 32, lineHeight: 36, fontWeight: "700", letterSpacing: -0.6 },
  pill: { alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  button: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 18, paddingVertical: 10, gap: 7, borderRadius: 100 },
  buttonLabel: { fontWeight: "600", lineHeight: 20 },
  disabled: { opacity: 0.5 },
  textButton: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 4 },
  state: { alignItems: "center", paddingVertical: 24, gap: 10 },
  stateIcon: { width: 48, height: 48, backgroundColor: c.pale, borderRadius: 24, alignItems: "center", justifyContent: "center" },
  stateTitle: { fontWeight: "600", fontSize: 16 },
  center: { textAlign: "center", maxWidth: 380 },
});
