import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Heading } from "@/components/Heading";
import { ListSkeleton, Notice } from "@/components/States";
import { Text } from "@/components/ui/Text";
import { ApiError, listMyOrders, type ListMyOrdersOutput } from "@/lib/api.gen";
import { formatDate, formatTry } from "@/lib/format";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

type Order = ListMyOrdersOutput["orders"][number];

const statusLabel = (status: string) =>
  status === "confirmed" ? "Ödemeniz onaylandı" : status === "rejected" ? "Ödemeniz bulunamadı" : "Ödemeniz kontrol ediliyor";
const statusTone = (status: string) =>
  status === "confirmed" ? "text-primary" : status === "rejected" ? "text-destructive" : "text-muted-foreground";

export default function MyOrdersScreen() {
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [problem, setProblem] = useState<"signedOut" | "failed" | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setOrders((await listMyOrders()).orders);
      setProblem(null);
    } catch (error) {
      setProblem(error instanceof ApiError && error.status === 401 ? "signedOut" : "failed");
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const empty =
    problem === "signedOut" ? (
      <Notice
        title="Giriş yapmanız gerekiyor"
        body="Siparişlerinizi görmek için üye girişi yapın."
        action={{ label: "Giriş yap", onPress: () => router.dismissTo("/hesap") }}
      />
    ) : problem === "failed" ? (
      <Notice
        title="Siparişleriniz yüklenemedi"
        body="İnternet bağlantınızı kontrol edip tekrar deneyin."
        action={{ label: "Tekrar dene", onPress: () => void load() }}
      />
    ) : orders === null ? (
      <ListSkeleton />
    ) : (
      <Notice
        title="Henüz siparişiniz yok"
        body="Hizmet seçip ödeme bildirimi gönderdiğinizde burada görünür."
        action={{ label: "Hizmetleri incele", onPress: () => router.dismissTo("/hizmetler") }}
      />
    );

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={problem ? [] : (orders ?? [])}
      keyExtractor={(order) => order.id}
      contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.item }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load().finally(() => setRefreshing(false));
          }}
        />
      }
      ListEmptyComponent={empty}
      renderItem={({ item: order }) => (
        <View className="gap-stack rounded-card bg-card p-inset">
          <View className="flex-row items-baseline justify-between gap-item">
            <Heading size={17} style={{ flex: 1 }}>
              Sipariş #{order.orderNo}
            </Heading>
            <Text className="text-[13px] text-muted-foreground">{formatDate(order.createdAt)}</Text>
          </View>
          <Text className={`text-[15px] font-semibold ${statusTone(order.status)}`}>{statusLabel(order.status)}</Text>
          <View className="gap-inline pt-inline">
            {order.items.map((item) => (
              <View key={item.id} className="flex-row items-baseline justify-between gap-item">
                <Text className="flex-1 text-[15px] text-foreground">{item.name}</Text>
                <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                  {formatTry(item.price)}
                </Text>
              </View>
            ))}
          </View>
          <View className="flex-row items-baseline justify-between gap-item border-t border-border pt-stack">
            <Text className="flex-1 text-[15px] font-semibold text-foreground">Toplam</Text>
            <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
              {formatTry(order.total)}
            </Text>
          </View>
        </View>
      )}
    />
  );
}
