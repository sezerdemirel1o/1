import { Image } from "expo-image";
import type { ImageStyle, StyleProp } from "react-native";

import { useThemeColors } from "@/lib/theme";

interface RemoteImageProps {
  uri: string;
  style: StyleProp<ImageStyle>;
  label: string;
}

/** A picture from the backend. Its link changes every week, so the cache is keyed on the file itself. */
export function RemoteImage({ uri, style, label }: RemoteImageProps) {
  const c = useThemeColors();
  const source = /^https?:/.test(uri) ? { uri, cacheKey: uri.split("?")[0] ?? uri } : { uri };
  return (
    <Image
      source={source}
      contentFit="cover"
      transition={200}
      accessibilityLabel={label}
      style={[{ backgroundColor: c.muted }, style]}
    />
  );
}
