import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#f5f7fa",
    foreground: "#0f2a43",
    card: "#ffffff",
    cardForeground: "#0f2a43",
    primary: "#0f2a43",
    primaryForeground: "#ffffff",
    secondary: "#e6eaf0",
    secondaryForeground: "#0f2a43",
    muted: "#e6eaf0",
    mutedForeground: "#55677a",
    destructive: "#c41e30",
    destructiveForeground: "#ffffff",
    border: "#dde3ea",
    input: "#e8ecf2",
    // The brand's own colours: the navy panel and the three arcs of the SEÇ Atlas mark.
    brandNavy: "#0f2a43",
    onBrand: "#ffffff",
    onBrandMuted: "#b9c7d6",
    brandGreen: "#34d399",
    brandCoral: "#ff6b6b",
    brandYellow: "#ffc400",
    success: "#0b7a55",
  },
  dark: {
    background: "#0b2036",
    foreground: "#f5f7fa",
    card: "#14304c",
    cardForeground: "#f5f7fa",
    primary: "#34d399",
    primaryForeground: "#0b2036",
    secondary: "#1c3a58",
    secondaryForeground: "#f5f7fa",
    muted: "#1c3a58",
    mutedForeground: "#a0b2c4",
    destructive: "#ff6b6b",
    destructiveForeground: "#0b2036",
    border: "#284664",
    input: "#1c3a58",
    brandNavy: "#14304c",
    onBrand: "#ffffff",
    onBrandMuted: "#b9c7d6",
    brandGreen: "#34d399",
    brandCoral: "#ff6b6b",
    brandYellow: "#ffc400",
    success: "#34d399",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
