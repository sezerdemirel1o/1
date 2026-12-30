import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminGate } from "@/components/AdminGate";
import { HeaderActions, SegmentedControl } from "@/components/native";
import { RemoteImage } from "@/components/RemoteImage";
import { Notice } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useAdminCatalog } from "@/lib/admin";
import { formatTry } from "@/lib/format";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function AdminCatalogScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { load, reload } = useAdminCatalog();
  const [view, setView] = useState<"service" | "package">("service");
  const create = () => router.push(view === "service" ? "/yonetim/hizmet" : "/yonetim/paket");

  return (
    <AdminGate load={load} reload={reload}>
      {(catalog) => {
        const rows: { id: string; name: string; price: number; imageUrl: string | null; isActive: boolean }[] =
          view === "service" ? catalog.services : catalog.packages;
        return (
          <>
            <HeaderActions actions={[{ icon: "plus", label: view === "service" ? "Yeni hizmet" : "Yeni paket", onPress: create }]} />
            <FlatList
              className="flex-1 bg-background"
              contentInsetAdjustmentBehavior="automatic"
              data={rows}
              keyExtractor={(row) => row.id}
              contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.stack }}
              ListHeaderComponent={
                <View className="gap-item pb-stack">
                  <SegmentedControl
                    options={[
                      { label: "Hizmetler", value: "service" },
                      { label: "Paketler", value: "package" },
                    ]}
                    value={view}
                    onChange={setView}
                  />
                  <Button variant="tinted" onPress={create}>
                    {view === "service" ? "Yeni hizmet ekle" : "Yeni paket oluştur"}
                  </Button>
                </View>
              }
              ListEmptyComponent={
                <Notice
                  title={view === "service" ? "Henüz hizmet eklemediniz" : "Henüz paket oluşturmadınız"}
                  body={
                    view === "service"
                      ? "Eklediğiniz hizmetler müşterilerinize Hizmetler sekmesinde görünür."
                      : "Paketler, eklediğiniz hizmetlerden seçtiklerinizi tek fiyatla sunar."
                  }
                />
              }
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`${item.name} düzenle`}
                  onPress={() =>
                    router.push({ pathname: view === "service" ? "/yonetim/hizmet" : "/yonetim/paket", params: { id: item.id } })
                  }
                  className="min-h-[64px] flex-row items-center gap-item rounded-card bg-card p-item active:bg-secondary"
                >
                  {item.imageUrl ? (
                    <RemoteImage uri={item.imageUrl} label={item.name} style={{ width: 56, height: 56, borderRadius: 10 }} />
                  ) : (
                    <View className="h-[56px] w-[56px] items-center justify-center rounded-[10px] bg-muted">
                      <SymbolView {...symbolProps("photo")} size={22} tintColor={c.mutedForeground} />
                    </View>
                  )}
                  <View className="flex-1 gap-inline">
                    <Text className="text-[17px] font-semibold text-foreground">{item.name}</Text>
                    <Text className="text-[15px] text-muted-foreground">
                      {formatTry(item.price)}
                      {item.isActive ? "" : "  ·  Gizli"}
                    </Text>
                  </View>
                  <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
                </Pressable>
              )}
            />
          </>
        );
      }}
    </AdminGate>
  );
}
