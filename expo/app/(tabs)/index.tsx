import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback } from "react";
import { ScrollView, View } from "react-native";

import { BrandStripe } from "@/components/BrandStripe";
import { Heading } from "@/components/Heading";
import { RemoteImage } from "@/components/RemoteImage";
import { Notice } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useCatalog } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { space, useThemeColors } from "@/lib/theme";

const logo = require("../../assets/logo.png");

export default function WelcomeScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const { data, loading, failed, reload } = useCatalog();
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );
  const owner = data?.owner;
  const offers = (data?.services.length ?? 0) + (data?.packages.length ?? 0);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        ...readable,
        paddingTop: pad.top + space.inset,
        paddingBottom: pad.bottom + space.group,
        paddingHorizontal: space.margin,
      }}
    >
      <BrandStripe />
      <View className="mt-margin flex-row items-center gap-item">
        <Image source={logo} style={{ width: 44, height: 44, borderRadius: 22 }} accessibilityLabel="SEÇ Atlas logosu" />
        <View className="flex-1">
          <Heading size={22}>SEÇ Atlas</Heading>
          <Text className="text-[13px] text-muted-foreground">İSG ve SEÇ süreçlerinin dijital atlası</Text>
        </View>
      </View>

      <Heading size={34} style={{ marginTop: space.group }}>
        HOŞ GELDİNİZ
      </Heading>

      <View
        style={{ backgroundColor: c.brandNavy, borderRadius: 28, padding: space.margin, marginTop: space.inset, gap: space.inset }}
      >
        <View className="flex-row items-center gap-inset">
          {owner?.photoUrl ? (
            <RemoteImage
              uri={owner.photoUrl}
              label={`${owner.fullName} fotoğrafı`}
              style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: c.brandGreen }}
            />
          ) : (
            <Image
              source={logo}
              style={{ width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: c.brandGreen }}
              accessible={false}
            />
          )}
          <View className="flex-1 gap-inline">
            {loading && !owner ? (
              <View className="h-[24px] w-3/4 rounded-control" style={{ backgroundColor: c.onBrandMuted, opacity: 0.25 }} />
            ) : (
              <Heading size={22} color={c.onBrand}>
                {owner?.fullName ?? ""}
              </Heading>
            )}
            {owner?.profession ? (
              <Text className="text-[15px] font-semibold" style={{ color: c.brandGreen }}>
                {owner.profession}
              </Text>
            ) : null}
          </View>
        </View>
        {owner?.education ? (
          <View className="flex-row items-start gap-stack">
            <SymbolView
              {...symbolProps("graduationcap", { android: "school" })}
              size={18}
              tintColor={c.brandYellow}
              style={{ marginTop: 2 }}
            />
            <Text className="flex-1 text-[15px] leading-[21px]" style={{ color: c.onBrand }}>
              {owner.education}
            </Text>
          </View>
        ) : null}
        {owner?.about ? (
          <Text className="text-[15px] leading-[22px]" style={{ color: c.onBrandMuted }}>
            {owner.about}
          </Text>
        ) : null}
      </View>

      {failed && !data ? (
        <Notice title="Bilgiler yüklenemedi" body="İnternet bağlantınızı kontrol edip tekrar deneyin." action={{ label: "Tekrar dene", onPress: () => void reload() }} />
      ) : (
        <View className="mt-group gap-item">
          <Text className="text-[17px] leading-[24px] text-foreground">
            İş sağlığı ve güvenliği hizmetlerini inceleyin, ihtiyacınız olanları seçerek kendi paketinizi oluşturun.
          </Text>
          <Button onPress={() => router.navigate("/hizmetler")}>
            {offers > 0 ? "Hizmetleri incele" : "Hizmetlere git"}
          </Button>
        </View>
      )}
    </ScrollView>
  );
}
