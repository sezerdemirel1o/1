import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, ScrollView, View } from "react-native";

import { Heading } from "@/components/Heading";
import { SegmentedControl } from "@/components/native";
import { OfferCard } from "@/components/OfferCard";
import { ListSkeleton, Notice } from "@/components/States";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { type CartKind, useCart } from "@/lib/cart";
import { type Package, type Service, useCatalog } from "@/lib/catalog";
import { tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useTabInsets } from "@/lib/tab-insets";
import { space } from "@/lib/theme";

type Row = { kind: "service"; item: Service } | { kind: "package"; item: Package };

export default function ServicesScreen() {
  const pad = useTabInsets();
  const { data, loading, failed, reload } = useCatalog();
  const cart = useCart();
  const toast = useToast();
  const [view, setView] = useState<CartKind>("service");
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  const [category, setCategory] = useState("");
  const all: Row[] =
    view === "service"
      ? (data?.services ?? []).map((item) => ({ kind: "service", item }))
      : (data?.packages ?? []).map((item) => ({ kind: "package", item }));
  // The headings the owner filed these under, in the order they first appear.
  const categories = [...new Set(all.map((row) => row.item.category).filter(Boolean))];
  const shown = categories.includes(category) ? category : "";
  const rows = shown ? all.filter((row) => row.item.category === shown) : all;
  const serviceName = (id: string) => data?.services.find((s) => s.id === id)?.name;

  const toggle = (row: Row) => {
    const adding = !cart.has(row.kind, row.item.id);
    cart.toggle(row.kind, row.item.id);
    tick();
    toast.show({ message: adding ? "Paketinize eklendi" : "Paketinizden çıkarıldı" });
  };

  const empty = loading ? (
    <ListSkeleton />
  ) : failed && !data ? (
    <Notice
      title="Hizmetler yüklenemedi"
      body="İnternet bağlantınızı kontrol edip tekrar deneyin."
      action={{ label: "Tekrar dene", onPress: () => void reload() }}
    />
  ) : (
    <Notice
      title={view === "service" ? "Henüz hizmet eklenmedi" : "Henüz paket eklenmedi"}
      body="Yeni hizmetler yayınlandığında burada görünecek."
    />
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={rows}
      keyExtractor={(row) => `${row.kind}:${row.item.id}`}
      contentContainerStyle={{
        ...readable,
        paddingTop: pad.top + space.inset,
        paddingBottom: pad.bottom + space.group,
        paddingHorizontal: space.margin,
        gap: space.item,
      }}
      ListHeaderComponent={
        <View className="gap-inset pb-stack">
          <Heading size={34}>Hizmetler</Heading>
          <SegmentedControl
            options={[
              { label: "Tek tek hizmetler", value: "service" },
              { label: "Hazır paketler", value: "package" },
            ]}
            value={view}
            onChange={(next) => {
              setView(next);
              setCategory("");
            }}
          />
          {categories.length > 1 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -space.margin }}
              contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
            >
              {["", ...categories].map((name) => {
                const active = name === shown;
                return (
                  <Pressable
                    key={name || "all"}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setCategory(name)}
                    className={
                      active
                        ? "min-h-[44px] justify-center rounded-full bg-primary px-4 active:opacity-80"
                        : "min-h-[44px] justify-center rounded-full bg-card px-4 active:bg-secondary"
                    }
                  >
                    <Text className={active ? "text-[15px] font-semibold text-primary-foreground" : "text-[15px] text-foreground"}>
                      {name || "Tümü"}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : null}
          {all.length > 0 ? <Text className="text-[13px] text-muted-foreground">Fiyatlara KDV dahil değildir.</Text> : null}
        </View>
      }
      ListEmptyComponent={empty}
      renderItem={({ item: row }) => (
        <OfferCard
          name={row.item.name}
          description={row.item.description}
          price={row.item.price}
          priceUnit={row.item.priceUnit}
          imageUrl={row.item.imageUrl}
          {...(row.kind === "service"
            ? { deliveryNote: row.item.deliveryNote }
            : { contents: row.item.serviceIds.map(serviceName).filter((n): n is string => !!n) })}
          selected={cart.has(row.kind, row.item.id)}
          onToggle={() => toggle(row)}
        />
      )}
    />
  );
}
