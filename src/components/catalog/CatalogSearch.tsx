import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { colors, radius, spacing } from "@/components/ui";

type CatalogSearchProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

/** Kolom pencarian katalog dengan tombol hapus dan penanda fokus. */
export function CatalogSearch({
  value,
  onChangeText,
  placeholder = "Cari nama atau famili…",
}: CatalogSearchProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.field, isFocused && styles.fieldFocused]}>
      <Ionicons name="search-outline" size={18} color={colors.textSubtle} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSubtle}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={styles.input}
        accessibilityLabel="Cari tanaman di ensiklopedia"
      />
      {value.length > 0 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Hapus pencarian"
          hitSlop={8}
          onPress={() => onChangeText("")}
          style={({ pressed }) => [styles.clear, pressed && styles.pressed]}
        >
          <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  fieldFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  clear: {
    padding: spacing.xs,
  },
  pressed: {
    opacity: 0.6,
  },
});
