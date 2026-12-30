import { Pressable, View } from "react-native";

import { RemoteImage } from "@/components/RemoteImage";
import { Text } from "@/components/ui/Text";
import { canPickImages, pickImage, type PickedImage } from "@/lib/device";

interface ImageFieldProps {
  label: string;
  /** The picture shown now: the one just picked, else the saved one. */
  uri: string | null;
  aspect: [number, number];
  round?: boolean;
  onPick: (image: PickedImage) => void;
  onRemove?: () => void;
}

export function ImageField({ label, uri, aspect, round, onPick, onRemove }: ImageFieldProps) {
  const choose = async () => {
    const image = await pickImage(aspect).catch(() => null);
    if (image) onPick(image);
  };
  return (
    <View className="gap-stack">
      <Text className="text-[15px] font-semibold text-foreground">{label}</Text>
      {uri ? (
        <RemoteImage
          uri={uri}
          label={label}
          style={
            round
              ? { width: 112, height: 112, borderRadius: 56 }
              : { width: "100%", aspectRatio: aspect[0] / aspect[1], borderRadius: 12 }
          }
        />
      ) : null}
      {canPickImages ? (
        <View className="flex-row flex-wrap gap-stack">
          <Pressable
            accessibilityRole="button"
            onPress={choose}
            className="min-h-[44px] justify-center rounded-control bg-secondary px-4 active:opacity-70"
          >
            <Text className="font-semibold text-secondary-foreground">{uri ? "Görseli değiştir" : "Görsel seç"}</Text>
          </Pressable>
          {uri && onRemove ? (
            <Pressable
              accessibilityRole="button"
              onPress={onRemove}
              className="min-h-[44px] justify-center rounded-control px-4 active:opacity-70"
            >
              <Text className="font-semibold text-destructive">Görseli kaldır</Text>
            </Pressable>
          ) : null}
        </View>
      ) : (
        <Text className="text-[13px] text-muted-foreground">
          Görsel seçmek için uygulamanın güncellenmesi gerekiyor. Uygulamayı kapatıp yeniden açın.
        </Text>
      )}
    </View>
  );
}
