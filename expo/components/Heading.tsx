import { Text, type TextProps } from "react-native";

import { useThemeColors } from "@/lib/theme";

interface HeadingProps extends TextProps {
  size?: 17 | 22 | 28 | 34;
  color?: string;
}

/** Titles in Montserrat, the face of the SEÇ Atlas wordmark. */
export function Heading({ size = 28, color, style, ...props }: HeadingProps) {
  const c = useThemeColors();
  return (
    <Text
      accessibilityRole="header"
      style={[
        {
          fontFamily: size >= 28 ? "Montserrat_800ExtraBold" : "Montserrat_700Bold",
          fontSize: size,
          lineHeight: Math.round(size * 1.2),
          letterSpacing: size >= 28 ? -0.5 : 0,
          color: color ?? c.foreground,
        },
        style,
      ]}
      {...props}
    />
  );
}
