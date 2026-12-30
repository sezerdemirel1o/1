import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Field } from "@/components/Field";
import { SaveBar } from "@/components/SaveBar";
import { ListSkeleton, Notice } from "@/components/States";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useAccount } from "@/lib/account";
import { deleteMyAccount, saveMyProfile } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

export default function MembershipScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { status, account, reload } = useAccount();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [filled, setFilled] = useState(false);

  // The saved values fill the form once; later reloads never overwrite what is being typed.
  useEffect(() => {
    if (!account || filled) return;
    setFullName(account.fullName);
    setPhone(account.phone);
    setCompany(account.company);
    setFilled(true);
  }, [account, filled]);

  if (status !== "ready" || !account) {
    return (
      <View className="flex-1 bg-background" style={{ padding: space.margin }}>
        {status === "checking" ? (
          <ListSkeleton rows={2} />
        ) : (
          <Notice
            title={status === "signedOut" ? "Giriş yapmanız gerekiyor" : "Bilgileriniz yüklenemedi"}
            body={status === "signedOut" ? "Üyelik bilgileriniz için giriş yapın." : "İnternet bağlantınızı kontrol edip tekrar deneyin."}
            action={
              status === "signedOut"
                ? { label: "Giriş yap", onPress: () => router.dismissTo("/hesap") }
                : { label: "Tekrar dene", onPress: () => void reload() }
            }
          />
        )}
      </View>
    );
  }

  const save = async () => {
    if (fullName.trim().length < 3) {
      setNameError("Lütfen adınızı ve soyadınızı yazın.");
      return;
    }
    setNameError(null);
    setProblem(null);
    setSaving(true);
    try {
      await saveMyProfile({ fullName: fullName.trim(), phone: phone.trim(), company: company.trim() });
      await reload();
      toast.show({ message: "Bilgileriniz kaydedildi" });
      router.back();
    } catch {
      setProblem("Kaydedilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.");
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    setProblem(null);
    try {
      await deleteMyAccount();
      await signOut();
      toast.show({ message: "Üyeliğiniz silindi" });
      router.dismissTo("/hesap");
    } catch {
      setProblem("Üyeliğiniz silinemedi. Tekrar deneyin.");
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
        <View className="gap-inline">
          <Text className="text-[13px] text-muted-foreground">E-posta adresiniz</Text>
          <Text selectable className="text-[17px] text-foreground">
            {account.email}
          </Text>
        </View>
        <Field
          label="Adınız Soyadınız"
          value={fullName}
          onChangeText={setFullName}
          error={nameError}
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          maxLength={120}
        />
        <Field
          label="Telefon numaranız"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          maxLength={30}
        />
        <Field label="Firma adı (isteğe bağlı)" value={company} onChangeText={setCompany} maxLength={150} />
        {account.isAdmin ? (
          <SaveBar saving={saving} problem={problem} onSave={() => void save()} />
        ) : (
          <>
            <SaveBar saving={saving} problem={problem} onSave={() => void save()} onDelete={() => void remove()} deleteLabel="Üyeliğimi sil" />
            <Text className="text-[13px] leading-[18px] text-muted-foreground">
              Üyeliğinizi sildiğinizde giriş bilgileriniz ve üyelik bilgileriniz kalıcı olarak silinir; bu işlem geri alınamaz.
            </Text>
          </>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
