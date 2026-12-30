import { Image } from "expo-image";
import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

import { BrandStripe } from "@/components/BrandStripe";
import { Heading } from "@/components/Heading";
import { Text } from "@/components/ui/Text";
import { space, useThemeColors } from "@/lib/theme";

const logo = require("../assets/logo.png");

const SHOWN_FOR = 4000;

/** The greeting that covers the app for four seconds each time it opens, then gives way to the home screen. */
export function WelcomeSplash() {
  const c = useThemeColors();
  const opacity = useRef(new Animated.Value(1)).current;
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 350, useNativeDriver: true }).start(() => setGone(true));
    }, SHOWN_FOR);
    return () => clearTimeout(timer);
  }, [opacity]);

  if (gone) return null;
  return (
    <Animated.View
      accessibilityLabel="Hoş geldiniz"
      style={[StyleSheet.absoluteFill, { backgroundColor: c.brandNavy, opacity, zIndex: 100 }]}
    >
      <View className="flex-1 items-center justify-center" style={{ padding: space.group, gap: space.inset }}>
        <Image source={logo} style={{ width: 132, height: 132, borderRadius: 66 }} accessible={false} />
        <View style={{ width: 96 }}>
          <BrandStripe />
        </View>
        <Heading size={34} color={c.onBrand} style={{ textAlign: "center" }}>
          HOŞ GELDİNİZ
        </Heading>
        <Heading size={22} color={c.brandGreen} style={{ textAlign: "center" }}>
          SEÇ Atlas
        </Heading>
        <Text className="text-center text-[15px]" style={{ color: c.onBrandMuted }}>
          İSG ve SEÇ süreçlerinin dijital atlası
        </Text>
      </View>
    </Animated.View>
  );
}
