import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminGate } from "@/components/AdminGate";
import { Field } from "@/components/Field";
import { ImageField } from "@/components/ImageField";
import { Toggle } from "@/components/native";
import { SaveBar } from "@/components/SaveBar";
import { Text } from "@/components/ui/Text";
import { type AdminCatalog, useAdminCatalog } from "@/lib/admin";
import { createPackage, deletePackage, updatePackage } from "@/lib/api.gen";
import type { PickedImage } from "@/lib/device";
import { formatTry, parsePrice, priceToText } from "@/lib/format";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function PackageFormScreen() {
  const { load, reload } = useAdminCatalog();
  return (
    <AdminGate load={load} reload={reload}>
      {(catalog) => <PackageForm catalog={catalog} />}
    </AdminGate>
  );
}

function PackageForm({ catalog }: { catalog: AdminCatalog }) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const saved = id ? catalog.packages.find((p) => p.id === id) : undefined;
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [category, setCategory] = useState("");
  const [priceUnit, setPriceUnit] = useState("");
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [removed, setRemoved] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    if (!saved || filled) return;
    setName(saved.name);
    setDescription(saved.description);
    setPrice(priceToText(saved.price));
    setIsActive(saved.isActive);
    setCategory(saved.category);
    setPriceUnit(saved.priceUnit);
    setServiceIds(saved.serviceIds);
    setFilled(true);
  }, [saved, filled]);

  const separate = catalog.services.filter((s) => serviceIds.includes(s.id)).reduce((sum, s) => sum + s.price, 0);

  const save = async () => {
    const amount = parsePrice(price);
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Paketin adını yazın.";
    if (amount === null) next.price = "Fiyatı rakamla yazın. Örn. 1.250 veya 1250,50";
    setErrors(next);
    if (!name.trim() || amount === null) return;
    setSaving(true);
    setProblem(null);
    const fields = {
      name: name.trim(),
      description: description.trim(),
      price: amount,
      isActive,
      category: category.trim(),
      priceUnit: priceUnit.trim(),
      serviceIds,
      ...(picked ? { image: { base64: picked.base64, mime: picked.mime } } : {}),
    };
    try {
      if (saved) await updatePackage({ id: saved.id, ...fields, ...(removed && !picked ? { removeImage: true } : {}) });
      else await createPackage(fields);
      router.back();
    } catch {
      setProblem("Kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.");
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!saved) return;
    setSaving(true);
    try {
      await deletePackage({ id: saved.id });
      router.back();
    } catch {
      setProblem("Silinemedi. Tekrar deneyin.");
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        data={catalog.services}
        keyExtractor={(service) => service.id}
        contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.stack }}
        ListHeaderComponent={
          <View className="gap-inset pb-stack">
            <ImageField
              label="Ön izleme görseli"
              uri={picked?.uri ?? (removed ? null : (saved?.imageUrl ?? null))}
              aspect={[16, 9]}
              onPick={(image) => {
                setPicked(image);
                setRemoved(false);
              }}
              onRemove={() => {
                setPicked(null);
                setRemoved(true);
              }}
            />
            <Field label="Paketin adı" value={name} onChangeText={setName} error={errors.name ?? null} maxLength={150} />
            <Field label="Açıklama" value={description} onChangeText={setDescription} multiline maxLength={4000} />
            <Field
              label="Paket fiyatı (₺)"
              hint={serviceIds.length > 0 ? `Seçili hizmetlerin ayrı ayrı toplamı: ${formatTry(separate)}` : undefined}
              value={price}
              onChangeText={setPrice}
              keyboardType="decimal-pad"
              error={errors.price ?? null}
              maxLength={15}
            />
            <Field
              label="Fiyat birimi (isteğe bağlı)"
              hint="Fiyatın yanında görünür. Örn. / ay, / kişi"
              value={priceUnit}
              onChangeText={setPriceUnit}
              autoCapitalize="none"
              maxLength={30}
            />
            <Field
              label="Kategori (isteğe bağlı)"
              hint="Aynı kategorideki kayıtlar müşterilere birlikte listelenir."
              value={category}
              onChangeText={setCategory}
              maxLength={80}
            />
            <Toggle label="Yayında" detail="Kapalıyken müşteriler bu paketi görmez" value={isActive} onChange={setIsActive} />
            <Text className="pt-stack text-[15px] font-semibold text-foreground">Paketin içindeki hizmetler</Text>
          </View>
        }
        ListEmptyComponent={
          <Text className="text-[15px] text-muted-foreground">
            Pakete koyabilmek için önce Hizmetler bölümünden hizmet ekleyin.
          </Text>
        }
        renderItem={({ item: service }) => {
          const checked = serviceIds.includes(service.id);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked }}
              onPress={() =>
                setServiceIds((list) => (checked ? list.filter((s) => s !== service.id) : [...list, service.id]))
              }
              className="min-h-[52px] flex-row items-center gap-item rounded-control bg-card px-inset py-stack active:bg-secondary"
            >
              <SymbolView
                {...symbolProps(checked ? "checkmark.circle.fill" : "circle", {
                  android: checked ? "check_circle" : "radio_button_unchecked",
                })}
                size={24}
                tintColor={checked ? c.primary : c.mutedForeground}
              />
              <Text className="flex-1 text-[17px] text-foreground">{service.name}</Text>
              <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {formatTry(service.price)}
              </Text>
            </Pressable>
          );
        }}
        ListFooterComponent={
          <View className="pt-inset">
            <SaveBar
              saving={saving}
              problem={problem}
              onSave={() => void save()}
              {...(saved ? { onDelete: () => void remove(), deleteLabel: "Paketi sil" } : {})}
            />
          </View>
        }
      />
    </KeyboardAvoidingView>
  );
}
