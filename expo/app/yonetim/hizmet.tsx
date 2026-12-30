import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminGate } from "@/components/AdminGate";
import { Field } from "@/components/Field";
import { ImageField } from "@/components/ImageField";
import { Toggle } from "@/components/native";
import { SaveBar } from "@/components/SaveBar";
import { type AdminCatalog, useAdminCatalog } from "@/lib/admin";
import { createService, deleteService, updateService } from "@/lib/api.gen";
import type { PickedImage } from "@/lib/device";
import { parsePrice, priceToText } from "@/lib/format";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function ServiceFormScreen() {
  const { load, reload } = useAdminCatalog();
  return (
    <AdminGate load={load} reload={reload}>
      {(catalog) => <ServiceForm catalog={catalog} />}
    </AdminGate>
  );
}

function ServiceForm({ catalog }: { catalog: AdminCatalog }) {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const saved = id ? catalog.services.find((s) => s.id === id) : undefined;
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [deliveryNote, setDeliveryNote] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [category, setCategory] = useState("");
  const [priceUnit, setPriceUnit] = useState("");
  const [picked, setPicked] = useState<PickedImage | null>(null);
  const [removed, setRemoved] = useState(false);
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({});
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [filled, setFilled] = useState(false);

  // The saved values fill the form once; later reloads never overwrite what is being typed.
  useEffect(() => {
    if (!saved || filled) return;
    setName(saved.name);
    setDescription(saved.description);
    setPrice(priceToText(saved.price));
    setDeliveryNote(saved.deliveryNote);
    setIsActive(saved.isActive);
    setCategory(saved.category);
    setPriceUnit(saved.priceUnit);
    setFilled(true);
  }, [saved, filled]);

  const save = async () => {
    const amount = parsePrice(price);
    const next: typeof errors = {};
    if (!name.trim()) next.name = "Hizmetin adını yazın.";
    if (amount === null) next.price = "Fiyatı rakamla yazın. Örn. 1.250 veya 1250,50";
    setErrors(next);
    if (!name.trim() || amount === null) return;
    setSaving(true);
    setProblem(null);
    const fields = {
      name: name.trim(),
      description: description.trim(),
      price: amount,
      deliveryNote: deliveryNote.trim(),
      isActive,
      category: category.trim(),
      priceUnit: priceUnit.trim(),
      ...(picked ? { image: { base64: picked.base64, mime: picked.mime } } : {}),
    };
    try {
      if (saved) await updateService({ id: saved.id, ...fields, ...(removed && !picked ? { removeImage: true } : {}) });
      else await createService(fields);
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
      await deleteService({ id: saved.id });
      router.back();
    } catch {
      setProblem("Silinemedi. Tekrar deneyin.");
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.inset }}
      >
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
        <Field label="Hizmetin adı" value={name} onChangeText={setName} error={errors.name ?? null} maxLength={150} />
        <Field label="Açıklama" value={description} onChangeText={setDescription} multiline maxLength={4000} />
        <Field
          label="Fiyat (₺)"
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
        <Field
          label="Teslim süresi"
          hint="Müşterilere gösterilir. Boş bırakabilirsiniz."
          value={deliveryNote}
          onChangeText={setDeliveryNote}
          maxLength={200}
        />
        <Toggle label="Yayında" detail="Kapalıyken müşteriler bu hizmeti görmez" value={isActive} onChange={setIsActive} />
        <SaveBar
          saving={saving}
          problem={problem}
          onSave={() => void save()}
          {...(saved ? { onDelete: () => void remove(), deleteLabel: "Hizmeti sil" } : {})}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
