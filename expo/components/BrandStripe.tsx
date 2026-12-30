import { View } from "react-native";

import { useThemeColors } from "@/lib/theme";

/** The coral, yellow and green bar that runs across every SEÇ Atlas cover. */
export function BrandStripe({ height = 6 }: { height?: number }) {
  const c = useThemeColors();
  return (
    <View style={{ flexDirection: "row", height, borderRadius: height / 2, overflow: "hidden" }} accessible={false}>
      <View style={{ flex: 1, backgroundColor: c.brandCoral }} />
      <View style={{ flex: 1, backgroundColor: c.brandYellow }} />
      <View style={{ flex: 1, backgroundColor: c.brandGreen }} />
    </View>
  );
}
