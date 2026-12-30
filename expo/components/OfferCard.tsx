import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Heading } from "@/components/Heading";
import { RemoteImage } from "@/components/RemoteImage";
import { Text } from "@/components/ui/Text";
import { formatTry } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

interface OfferCardProps {
  name: string;
  description: string;
  price: number;
  /** What the price is per, as the owner wrote it: "/ ay". */
  priceUnit?: string;
  imageUrl: string | null;
  /** A service's usual delivery time, as the owner wrote it. */
  deliveryNote?: string;
  /** The services inside a package. */
  contents?: string[];
  selected: boolean;
  onToggle: () => void;
}

/** One service or package as customers see it, with the button that puts it in their own package. */
export function OfferCard({ name, description, price, priceUnit, imageUrl, deliveryNote, contents, selected, onToggle }: OfferCardProps) {
  const c = useThemeColors();
  return (
    <View className="overflow-hidden rounded-card bg-card">
      {imageUrl ? <RemoteImage uri={imageUrl} label={name} style={{ width: "100%", aspectRatio: 16 / 9 }} /> : null}
      <View className="gap-stack p-inset">
        <Heading size={17}>{name}</Heading>
        {description ? <Text className="text-[15px] leading-[21px] text-muted-foreground">{description}</Text> : null}
        {contents && contents.length > 0 ? (
          <View className="gap-inline pt-inline">
            {contents.map((item) => (
              <View key={item} className="flex-row items-start gap-stack">
                <SymbolView {...symbolProps("checkmark")} size={16} tintColor={c.success} style={{ marginTop: 2 }} />
                <Text className="flex-1 text-[15px] text-foreground">{item}</Text>
              </View>
            ))}
          </View>
        ) : null}
        {deliveryNote ? (
          <View className="flex-row items-center gap-stack pt-inline">
            <SymbolView {...symbolProps("clock")} size={16} tintColor={c.mutedForeground} />
            <Text className="flex-1 text-[13px] text-muted-foreground">Teslim süresi: {deliveryNote}</Text>
          </View>
        ) : null}
        <View className="flex-row items-center justify-between gap-item pt-stack">
          <Heading size={22} style={{ flexShrink: 1, fontVariant: ["tabular-nums"] }}>
            {formatTry(price)}
            {priceUnit ? (
              <Text className="text-[15px] font-normal text-muted-foreground">
                {priceUnit.startsWith("+") ? "" : " "}
                {priceUnit}
              </Text>
            ) : null}
          </Heading>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={selected ? `${name} paketimden çıkar` : `${name} paketime ekle`}
            onPress={onToggle}
            className={
              selected
                ? "min-h-[44px] flex-row items-center gap-stack rounded-control bg-primary/15 px-4 active:opacity-70"
                : "min-h-[44px] flex-row items-center gap-stack rounded-control bg-primary px-4 active:opacity-80"
            }
          >
            <SymbolView
              {...symbolProps(selected ? "checkmark" : "plus")}
              size={18}
              tintColor={selected ? c.primary : c.primaryForeground}
            />
            <Text className={selected ? "font-semibold text-primary" : "font-semibold text-primary-foreground"}>
              {selected ? "Eklendi" : "Ekle"}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
