import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { FlatList, Pressable, RefreshControl, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Heading } from "@/components/Heading";
import { ListSkeleton, Notice } from "@/components/States";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ApiError, listOrders, type ListOrdersOutput, updateOrderStatus } from "@/lib/api.gen";
import { formatDate, formatTry } from "@/lib/format";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

type Order = ListOrdersOutput["orders"][number];
type Status = "pending" | "confirmed" | "rejected";

const statusLabel = (status: string) =>
  status === "confirmed" ? "Ödeme onaylandı" : status === "rejected" ? "Ödeme bulunamadı" : "Kontrol bekliyor";
const statusTone = (status: string) =>
  status === "confirmed" ? "text-primary" : status === "rejected" ? "text-destructive" : "text-muted-foreground";

export default function OrdersScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [problem, setProblem] = useState<"denied" | "failed" | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setOrders((await listOrders()).orders);
      setProblem(null);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      setProblem(status === 401 || status === 403 ? "denied" : "failed");
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const setStatus = async (order: Order, status: Status) => {
    const before = order.status;
    setOrders((list) => list?.map((o) => (o.id === order.id ? { ...o, status } : o)) ?? null);
    try {
      await updateOrderStatus({ id: order.id, status });
    } catch {
      setOrders((list) => list?.map((o) => (o.id === order.id ? { ...o, status: before } : o)) ?? null);
      toast.show({ message: "Durum kaydedilemedi" });
    }
  };

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={orders ?? []}
      keyExtractor={(order) => order.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load().finally(() => setRefreshing(false));
          }}
        />
      }
      contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.item }}
      ListEmptyComponent={
        problem === "denied" ? (
          <Notice title="Yönetici girişi gerekli" body="Bu ekranı yalnızca uygulama sahibi açabilir." />
        ) : problem === "failed" ? (
          <Notice title="Bildirimler yüklenemedi" body="İnternet bağlantınızı kontrol edin." action={{ label: "Tekrar dene", onPress: () => void load() }} />
        ) : orders === null ? (
          <ListSkeleton />
        ) : (
          <Notice title="Henüz ödeme bildirimi yok" body="Müşterileriniz ödeme yaptığını bildirdiğinde burada görünür." />
        )
      }
      renderItem={({ item: order }) => (
        <View className="gap-item rounded-card bg-card p-inset">
          <View className="flex-row items-start justify-between gap-item">
            <View className="flex-1 gap-inline">
              <Heading size={17}>{order.customerName}</Heading>
              <Text className="text-[13px] text-muted-foreground">
                #{order.orderNo} · {formatDate(order.createdAt)}
              </Text>
              {order.customerPhone ? (
                <Text selectable className="text-[15px] text-foreground">
                  {order.customerPhone}
                </Text>
              ) : null}
            </View>
            <Heading size={17} style={{ fontVariant: ["tabular-nums"] }}>
              {formatTry(order.total)}
            </Heading>
          </View>

          <View className="gap-stack">
            {order.items.map((item) => (
              <View key={item.id} className="gap-inline">
                <View className="flex-row items-baseline justify-between gap-item">
                  <Text className="flex-1 text-[15px] font-semibold text-foreground">
                    {item.name}
                    {item.kind === "package" ? " (paket)" : ""}
                  </Text>
                  <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                    {formatTry(item.price)}
                  </Text>
                </View>
                {item.details ? <Text className="text-[13px] text-muted-foreground">Detay: {item.details}</Text> : null}
                {item.deliveryRequest ? (
                  <Text className="text-[13px] text-muted-foreground">İstenen teslim süresi: {item.deliveryRequest}</Text>
                ) : null}
              </View>
            ))}
          </View>
          {order.note ? <Text className="text-[13px] text-muted-foreground">Not: {order.note}</Text> : null}

          <Text className={`text-[15px] font-semibold ${statusTone(order.status)}`}>{statusLabel(order.status)}</Text>
          <View className="flex-row flex-wrap gap-stack">
            {order.status !== "confirmed" ? (
              <Action label="Ödemeyi onayla" onPress={() => void setStatus(order, "confirmed")} primary />
            ) : null}
            {order.status !== "rejected" ? (
              <Action label="Ödeme gelmedi" onPress={() => void setStatus(order, "rejected")} />
            ) : null}
            {order.status !== "pending" ? <Action label="Beklemeye al" onPress={() => void setStatus(order, "pending")} /> : null}
          </View>
        </View>
      )}
    />
  );
}

function Action({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={
        primary
          ? "min-h-[44px] justify-center rounded-control bg-primary px-4 active:opacity-80"
          : "min-h-[44px] justify-center rounded-control bg-secondary px-4 active:opacity-70"
      }
    >
      <Text className={primary ? "font-semibold text-primary-foreground" : "font-semibold text-secondary-foreground"}>{label}</Text>
    </Pressable>
  );
}
