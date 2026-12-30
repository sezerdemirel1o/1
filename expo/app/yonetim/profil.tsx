import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AdminGate } from "@/components/AdminGate";
import { Field } from "@/components/Field";
import { Heading } from "@/components/Heading";
import { ImageField } from "@/components/ImageField";
import { SaveBar } from "@/components/SaveBar";
import { type AdminCatalog, useAdminCatalog } from "@/lib/admin";
import { updateOwnerProfile } from "@/lib/api.gen";
import { useCatalog } from "@/lib/catalog";
import type { PickedImage } from "@/lib/device";
import { formatIban } from "@/lib/format";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function ProfileFormScreen() {
  const { load, reload } = useAdminCatalog();
  return (
    <AdminGate load={load} reload={reload}>
      {(catalog) => <ProfileForm owner={catalog.owner} />}
    </AdminGate>
  );
}

function ProfileForm({ owner }: { owner: AdminCatalog["owner"] }) {
  const insets = useSafeAreaInsets();
  const publicCatalog = useCatalog();
  const [fullName, setFullName] = useState(owner.fullName);
  const [profession, setProfession] = useState(owner.profession);
  const [education, setEducation] = useState(owner.education);
  const [about, setAbout] = useState(owner.about);
  const [payeeName, setPayeeName] = useState(owner.payeeName);
  const [iban, setIban] = useState(formatIban(owner.iban));
  const [bankName, setBankName] = useState(owner.bankName);
  const [whatsapp, setWhatsapp] = useState(owner.whatsappNumber);
  const [photo, setPhoto] = useState<PickedImage | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  // A reload while nothing was typed yet keeps the form in step with what is saved.
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (touched) return;
    setFullName(owner.fullName);
    setProfession(owner.profession);
    setEducation(owner.education);
    setAbout(owner.about);
    setPayeeName(owner.payeeName);
    setIban(formatIban(owner.iban));
    setBankName(owner.bankName);
    setWhatsapp(owner.whatsappNumber);
  }, [owner, touched]);
  const edit = (set: (value: string) => void) => (value: string) => {
    setTouched(true);
    set(value);
  };

  const save = async () => {
    if (!fullName.trim() || !payeeName.trim() || !bankName.trim()) {
      setProblem("Ad soyad, alıcı adı ve banka adı boş bırakılamaz.");
      return;
    }
    if (iban.replace(/\s/g, "").length < 10) {
      setProblem("IBAN eksik görünüyor.");
      return;
    }
    if (whatsapp.replace(/\D/g, "").length < 10) {
      setProblem("WhatsApp numarasını alan koduyla birlikte yazın.");
      return;
    }
    setSaving(true);
    setProblem(null);
    try {
      await updateOwnerProfile({
        fullName: fullName.trim(),
        profession: profession.trim(),
        education: education.trim(),
        about: about.trim(),
        payeeName: payeeName.trim(),
        iban: iban.trim(),
        bankName: bankName.trim(),
        whatsappNumber: whatsapp.trim(),
        ...(photo ? { photo: { base64: photo.base64, mime: photo.mime } } : {}),
      });
      await publicCatalog.reload();
      router.back();
    } catch {
      setProblem("Kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.");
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
          label="Profil fotoğrafı"
          uri={photo?.uri ?? owner.photoUrl}
          aspect={[1, 1]}
          round
          onPick={(image) => {
            setTouched(true);
            setPhoto(image);
          }}
        />
        <Field label="Ad Soyad" value={fullName} onChangeText={edit(setFullName)} autoCapitalize="words" maxLength={120} />
        <Field
          label="Meslek"
          hint="Karşılama ekranında adınızın altında görünür."
          value={profession}
          onChangeText={edit(setProfession)}
          maxLength={300}
        />
        <Field label="Eğitim" value={education} onChangeText={edit(setEducation)} multiline maxLength={600} />
        <Field label="Hakkımda" value={about} onChangeText={edit(setAbout)} multiline maxLength={3000} />

        <View className="gap-inset pt-inset">
          <Heading size={22}>Ödeme bilgileri</Heading>
          <Field label="Alıcı adı soyadı" value={payeeName} onChangeText={edit(setPayeeName)} autoCapitalize="words" maxLength={120} />
          <Field label="IBAN" value={iban} onChangeText={edit(setIban)} autoCapitalize="characters" autoCorrect={false} maxLength={40} />
          <Field label="Banka" value={bankName} onChangeText={edit(setBankName)} maxLength={80} />
          <Field
            label="Bildirimlerin gideceği WhatsApp numarası"
            hint="Örn. 0545 913 05 28"
            value={whatsapp}
            onChangeText={edit(setWhatsapp)}
            keyboardType="phone-pad"
            maxLength={20}
          />
        </View>
        <SaveBar saving={saving} problem={problem} onSave={() => void save()} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
