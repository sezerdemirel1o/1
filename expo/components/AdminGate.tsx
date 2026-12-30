import { router } from "expo-router";
import type { ReactNode } from "react";
import { View } from "react-native";

import { ListSkeleton, Notice } from "@/components/States";
import type { AdminCatalog, AdminLoad } from "@/lib/admin";
import { space } from "@/lib/theme";

/** Shows an admin screen only once the backend has confirmed the signed-in person is the owner. */
export function AdminGate({
  load,
  reload,
  children,
}: {
  load: AdminLoad;
  reload: () => Promise<void>;
  children: (catalog: AdminCatalog) => ReactNode;
}) {
  if (load.state === "ready") return <>{children(load.catalog)}</>;
  return (
    <View className="flex-1 bg-background" style={{ padding: space.margin }}>
      {load.state === "loading" ? (
        <ListSkeleton />
      ) : load.state === "denied" ? (
        <Notice
          title="Yönetici girişi gerekli"
          body="Bu ekranı yalnızca uygulama sahibi açabilir."
          action={{ label: "Giriş ekranına dön", onPress: () => router.dismissTo("/hesap") }}
        />
      ) : (
        <Notice
          title="Bilgiler yüklenemedi"
          body="İnternet bağlantınızı kontrol edip tekrar deneyin."
          action={{ label: "Tekrar dene", onPress: () => void reload() }}
        />
      )}
    </View>
  );
}
