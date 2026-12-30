import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";

import { Field } from "@/components/Field";
import { Heading } from "@/components/Heading";
import { ListSkeleton, Notice } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { type CartItem, useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { formatTry } from "@/lib/format";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { space, useThemeColors } from "@/lib/theme";

export default function MyPackageScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const cart = useCart();
  const { data, loading, reload } = useCatalog();
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  // Only what is still on offer counts; something the owner withdrew drops out of the package.
  const lines = cart.items.flatMap((item) => {
    const offer = (item.kind === "service" ? data?.services : data?.packages)?.find((o) => o.id === item.id);
    return offer ? [{ item, name: offer.name, price: offer.price }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.price, 0);
  const waiting = loading && !data && cart.items.length > 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={lines}
        keyExtractor={(line) => `${line.item.kind}:${line.item.id}`}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          paddingTop: pad.top + space.inset,
          paddingBottom: pad.bottom + space.group,
          paddingHorizontal: space.margin,
          gap: space.item,
        }}
        ListHeaderComponent={
          <View className="gap-inline pb-stack">
            <Heading size={34}>Paketim</Heading>
            {lines.length > 0 ? (
              <Text className="text-[15px] text-muted-foreground">
                Her hizmet için isteklerinizi ve teslim süresi beklentinizi yazabilirsiniz.
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          waiting ? (
            <ListSkeleton rows={2} />
          ) : (
            <Notice
              title="Paketiniz henüz boş"
              body="Seçtiğiniz hizmetler ve paketler burada toplanır."
              action={{ label: "Hizmetleri incele", onPress: () => router.navigate("/hizmetler") }}
            />
          )
        }
        renderItem={({ item: line }) => (
          <Line item={line.item} name={line.name} price={line.price} tint={c.destructive} />
        )}
        ListFooterComponent={
          lines.length > 0 ? (
            <View className="gap-inset pt-inset">
              <View className="flex-row items-baseline justify-between gap-item">
                <Text className="text-[17px] font-semibold text-foreground">Toplam</Text>
                <Heading size={28} style={{ fontVariant: ["tabular-nums"] }}>
                  {formatTry(total)}
                </Heading>
              </View>
              <Button onPress={() => router.push("/odeme")}>Ödemeye geç</Button>
            </View>
          ) : undefined
        }
      />
    </KeyboardAvoidingView>
  );
}

function Line({ item, name, price, tint }: { item: CartItem; name: string; price: number; tint: string }) {
  const cart = useCart();
  return (
    <View className="gap-item rounded-card bg-card p-inset">
      <View className="flex-row items-start gap-item">
        <View className="flex-1 gap-inline">
          <Heading size={17}>{name}</Heading>
          <Text className="text-[15px] text-muted-foreground">
            {item.kind === "package" ? "Paket · " : ""}
            {formatTry(price)}
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${name} paketimden çıkar`}
          onPress={() => cart.remove(item.kind, item.id)}
          className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:bg-secondary"
        >
          <SymbolView {...symbolProps("trash")} size={20} tintColor={tint} />
        </Pressable>
      </View>
      <Field
        label="İstediğiniz detaylar"
        placeholder="Örn. iş yerinizin faaliyet alanı, çalışan sayısı, özel istekleriniz"
        multiline
        value={item.details}
        onChangeText={(details) => cart.update(item.kind, item.id, { details })}
        maxLength={2000}
      />
      <Field
        label="İstediğiniz teslim süresi"
        placeholder="Örn. 10 gün içinde"
        value={item.delivery}
        onChangeText={(delivery) => cart.update(item.kind, item.id, { delivery })}
        maxLength={200}
      />
    </View>
  );
}
