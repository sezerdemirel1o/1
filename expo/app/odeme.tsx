import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandStripe } from "@/components/BrandStripe";
import { Field } from "@/components/Field";
import { Heading } from "@/components/Heading";
import { Notice } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { useAccount } from "@/lib/account";
import { ApiError, submitOrder, type SubmitOrderOutput } from "@/lib/api.gen";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { copyText } from "@/lib/device";
import { formatIban, formatTry } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";

export default function PaymentScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const cart = useCart();
  const { data } = useCatalog();
  const toast = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState<SubmitOrderOutput | null>(null);

  const { status, account } = useAccount();

  // A member's saved details fill the form; whatever they type stays.
  useEffect(() => {
    if (!account || account.isAdmin) return;
    setName((v) => v || account.fullName);
    setPhone((v) => v || account.phone);
  }, [account]);

  const owner = data?.owner;
  const lines = cart.items.flatMap((item) => {
    const offer = (item.kind === "service" ? data?.services : data?.packages)?.find((o) => o.id === item.id);
    return offer ? [{ item, name: offer.name, price: offer.price }] : [];
  });
  const total = lines.reduce((sum, line) => sum + line.price, 0);

  const copy = async (label: string, value: string) => {
    const copied = await copyText(value);
    toast.show({ message: copied ? `${label} kopyalandı` : `${label} kopyalanamadı` });
  };

  const openWhatsApp = (url: string) => {
    Linking.openURL(url).catch(() => toast.show({ message: "WhatsApp açılamadı" }));
  };

  const send = async () => {
    const fullName = name.trim();
    if (fullName.length < 3) {
      setNameError("Lütfen adınızı ve soyadınızı yazın.");
      return;
    }
    setNameError(null);
    setProblem(null);
    setSending(true);
    try {
      const result = await submitOrder({
        customerName: fullName,
        customerPhone: phone.trim(),
        note: note.trim(),
        items: lines.map(({ item }) => ({
          kind: item.kind,
          id: item.id,
          details: item.details.trim(),
          deliveryRequest: item.delivery.trim(),
        })),
      });
      success();
      setDone(result);
      cart.clear();
      openWhatsApp(result.whatsappUrl);
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      setProblem(
        status === 401
          ? "Oturumunuz kapanmış. Hesabım sekmesinden tekrar giriş yapın."
          : status === 429
          ? "Çok fazla bildirim gönderildi. Lütfen biraz sonra tekrar deneyin."
          : status === 400
            ? "Seçtiğiniz hizmetlerden biri artık sunulmuyor. Paketinizi güncelleyip tekrar deneyin."
            : "Bildiriminiz gönderilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.",
      );
    } finally {
      setSending(false);
    }
  };

  const content = { ...readable, padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.inset };

  if (done) {
    return (
      <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={content}>
        <BrandStripe />
        <Heading size={28}>Bildiriminiz alındı</Heading>
        <Text className="text-[17px] leading-[24px] text-foreground">
          {formatTry(done.total)} tutarındaki ödeme bildiriminiz #{done.orderNo} numarasıyla kaydedildi. Hazırlanan
          WhatsApp mesajını göndererek kontrol talebinizi tamamlayın.
        </Text>
        <Button onPress={() => openWhatsApp(done.whatsappUrl)}>WhatsApp mesajını gönder</Button>
        <Button variant="tinted" onPress={() => router.replace("/siparislerim")}>
          Siparişlerimi gör
        </Button>
        <Button variant="ghost" onPress={() => router.dismissTo("/hizmetler")}>
          Hizmetlere dön
        </Button>
      </ScrollView>
    );
  }

  if (lines.length === 0) {
    return (
      <View className="flex-1 bg-background">
        <Notice
          title="Paketiniz boş"
          body="Ödeme bildirimi göndermek için önce hizmet seçin."
          action={{ label: "Hizmetleri incele", onPress: () => router.dismissTo("/hizmetler") }}
        />
      </View>
    );
  }

  if (status === "signedOut") {
    return (
      <View className="flex-1 bg-background">
        <Notice
          title="Sipariş vermek için üye girişi yapın"
          body="Üyeliğiniz yoksa birkaç saniyede ücretsiz oluşturabilirsiniz. Paketiniz sizi bekler."
          action={{ label: "Giriş yap veya üye ol", onPress: () => router.dismissTo("/hesap") }}
        />
      </View>
    );
  }

  const bankRows = [
    { label: "Alıcı", value: owner?.payeeName ?? "", copy: owner?.payeeName ?? "" },
    { label: "IBAN", value: formatIban(owner?.iban ?? ""), copy: owner?.iban ?? "" },
    { label: "Banka", value: owner?.bankName ?? "", copy: owner?.bankName ?? "" },
  ];

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={content}
      >
        <View className="gap-inline">
          <Text className="text-[15px] text-muted-foreground">Ödenecek tutar</Text>
          <Heading size={34} style={{ fontVariant: ["tabular-nums"] }}>
            {formatTry(total)}
          </Heading>
        </View>

        <View style={{ backgroundColor: c.brandNavy, borderRadius: 22, padding: space.inset, gap: space.item }}>
          <Text className="text-[13px] font-semibold" style={{ color: c.brandGreen }}>
            HAVALE / EFT BİLGİLERİ
          </Text>
          {bankRows.map((row) => (
            <View key={row.label} className="flex-row items-center gap-item">
              <View className="flex-1 gap-inline">
                <Text className="text-[13px]" style={{ color: c.onBrandMuted }}>
                  {row.label}
                </Text>
                <Text selectable className="text-[17px] font-semibold" style={{ color: c.onBrand }}>
                  {row.value}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${row.label} kopyala`}
                onPress={() => void copy(row.label, row.copy)}
                className="min-h-[44px] min-w-[44px] items-center justify-center rounded-control active:opacity-60"
              >
                <SymbolView {...symbolProps("doc.on.doc")} size={20} tintColor={c.onBrand} />
              </Pressable>
            </View>
          ))}
        </View>

        <View className="gap-stack rounded-card bg-card p-inset">
          {lines.map((line) => (
            <View key={`${line.item.kind}:${line.item.id}`} className="flex-row items-baseline justify-between gap-item">
              <Text className="flex-1 text-[15px] text-foreground">{line.name}</Text>
              <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {formatTry(line.price)}
              </Text>
            </View>
          ))}
        </View>

        <Field
          label="Adınız Soyadınız"
          value={name}
          onChangeText={setName}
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
        <Field label="Notunuz (isteğe bağlı)" value={note} onChangeText={setNote} multiline maxLength={1000} />

        {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
        <Text className="text-[13px] leading-[18px] text-muted-foreground">
          Ödemeyi yukarıdaki hesaba yaptıktan sonra butona dokunun. Bildiriminiz kaydedilir ve hazır bir WhatsApp mesajı
          açılır.
        </Text>
        <Button disabled={sending} className={sending ? "opacity-60" : undefined} onPress={() => void send()}>
          {sending ? "Gönderiliyor…" : "Ödeme yaptım, kontrol talep et"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
