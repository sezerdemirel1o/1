import { Image } from "expo-image";
import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import type { SFSymbol } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, View } from "react-native";

import { Field } from "@/components/Field";
import { Heading } from "@/components/Heading";
import { SegmentedControl } from "@/components/native";
import { RemoteImage } from "@/components/RemoteImage";
import { ListSkeleton, Notice } from "@/components/States";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { supabase } from "@/integrations/supabase/client";
import { rememberNewMember, useAccount } from "@/lib/account";
import { adminEmail } from "@/lib/admin";
import { getLinks } from "@/lib/api.gen";
import { useCatalog } from "@/lib/catalog";
import { readable } from "@/lib/layout";
import { isBackendAvailable } from "@/lib/lovable-api";
import { signIn, signOut, signUp } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { space, useThemeColors } from "@/lib/theme";

const logo = require("../../assets/logo.png");

type Href = "/yonetim/bildirimler" | "/yonetim/katalog" | "/yonetim/profil" | "/siparislerim" | "/uyelik";
interface MenuRow {
  title: string;
  detail: string;
  icon: SFSymbol;
  href: Href;
}

const adminMenu: MenuRow[] = [
  { title: "Ödeme bildirimleri", detail: "Kim, hangi hizmet için ne kadar ödedi", icon: "bell", href: "/yonetim/bildirimler" },
  { title: "Hizmetler ve paketler", detail: "Ekleyin, fiyatlandırın, görsel koyun", icon: "list.bullet", href: "/yonetim/katalog" },
  { title: "Bilgilerim", detail: "Fotoğraf, meslek, eğitim ve ödeme bilgileri", icon: "person.circle", href: "/yonetim/profil" },
];
const memberMenu: MenuRow[] = [
  { title: "Siparişlerim", detail: "Gönderdiğiniz ödeme bildirimleri ve durumları", icon: "bag", href: "/siparislerim" },
  { title: "Üyelik bilgilerim", detail: "Ad soyad, telefon, firma ve üyelik silme", icon: "person.circle", href: "/uyelik" },
];

const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

// What the sign-in service answers, in words a member can act on.
function signUpProblem(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  if (code === "user_already_exists") return "Bu e-posta adresiyle zaten bir üyelik var. Giriş yapmayı deneyin.";
  if (code === "weak_password") return "Bu şifre çok yaygın veya zayıf. Lütfen daha güçlü bir şifre seçin.";
  if (code === "over_email_send_rate_limit" || code === "over_request_rate_limit")
    return "Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.";
  return "Üyelik oluşturulamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.";
}

export default function AccountScreen() {
  const c = useThemeColors();
  const pad = useTabInsets();
  const toast = useToast();
  const { session, status, account, reload } = useAccount();
  const { data } = useCatalog();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [identity, setIdentity] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const start = () => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
  };

  const enter = async () => {
    const typed = identity.trim();
    // The owner types a user name; members type their e-mail address.
    const email = isEmail(typed) ? typed.toLowerCase() : adminEmail(typed);
    if (!email || password.length === 0) {
      setProblem("E-posta adresinizi ve şifrenizi yazın.");
      return;
    }
    start();
    try {
      await signIn(email, password);
      setPassword("");
    } catch {
      setProblem("E-posta adresi veya şifre hatalı.");
    } finally {
      setBusy(false);
    }
  };

  const join = async () => {
    const email = identity.trim().toLowerCase();
    if (fullName.trim().length < 3) return setProblem("Lütfen adınızı ve soyadınızı yazın.");
    if (!isEmail(email)) return setProblem("Geçerli bir e-posta adresi yazın.");
    if (password.length < 8) return setProblem("Şifreniz en az 8 karakter olmalı.");
    start();
    try {
      await rememberNewMember({ fullName: fullName.trim(), phone: phone.trim() });
      await signUp(email, password);
      const { data: current } = await supabase.auth.getSession();
      if (!current.session) {
        setMode("in");
        setNotice("E-posta adresinize bir doğrulama bağlantısı gönderdik. Bağlantıya dokunduktan sonra buradan giriş yapın.");
      }
      setPassword("");
    } catch (error) {
      setProblem(signUpProblem(error));
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    const email = identity.trim().toLowerCase();
    if (!isEmail(email)) return setProblem("Önce e-posta adresinizi yazın, size şifre yenileme bağlantısı gönderelim.");
    start();
    try {
      const { resetPasswordUrl } = await getLinks();
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: resetPasswordUrl });
      if (error) throw error;
      setNotice("Bu adresle bir üyelik varsa, şifre yenileme bağlantısı e-postanıza gönderildi.");
    } catch {
      setProblem("Bağlantı gönderilemedi. Biraz sonra tekrar deneyin.");
    } finally {
      setBusy(false);
    }
  };

  const openPrivacy = async () => {
    try {
      await Linking.openURL((await getLinks()).privacyUrl);
    } catch {
      toast.show({ message: "Gizlilik politikası açılamadı" });
    }
  };

  const owner = data?.owner;
  const menu = account?.isAdmin ? adminMenu : memberMenu;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          ...readable,
          paddingTop: pad.top + space.inset,
          paddingBottom: pad.bottom + space.group,
          paddingHorizontal: space.margin,
          gap: space.inset,
        }}
      >
        <Heading size={34}>Hesabım</Heading>

        {!isBackendAvailable() ? (
          <Notice title="Bu ön izlemede sunucuya ulaşılamıyor" body="Üyelik ana ön izlemede ve yüklü uygulamada çalışır." />
        ) : status === "checking" ? (
          <ListSkeleton rows={2} />
        ) : !session ? (
          <View className="gap-inset">
            <SegmentedControl
              options={[
                { label: "Giriş yap", value: "in" },
                { label: "Üye ol", value: "up" },
              ]}
              value={mode}
              onChange={(next) => {
                setMode(next);
                setProblem(null);
                setNotice(null);
              }}
            />
            <Text className="text-[15px] leading-[21px] text-muted-foreground">
              {mode === "in"
                ? "Sipariş vermek ve siparişlerinizi takip etmek için giriş yapın."
                : "Ücretsiz üyelik oluşturun; siparişlerinizi verin ve durumlarını buradan takip edin."}
            </Text>
            {mode === "up" ? (
              <>
                <Field
                  label="Adınız Soyadınız"
                  value={fullName}
                  onChangeText={setFullName}
                  autoComplete="name"
                  textContentType="name"
                  autoCapitalize="words"
                  maxLength={120}
                />
                <Field
                  label="Telefon numaranız (isteğe bağlı)"
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  textContentType="telephoneNumber"
                  maxLength={30}
                />
              </>
            ) : null}
            <Field
              label={mode === "in" ? "E-posta adresiniz" : "E-posta adresiniz"}
              hint={mode === "in" ? "Uygulama sahibi kullanıcı adıyla giriş yapar." : undefined}
              value={identity}
              onChangeText={setIdentity}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="username"
            />
            <Field
              label="Şifre"
              hint={mode === "up" ? "En az 8 karakter." : undefined}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete={mode === "in" ? "current-password" : "new-password"}
              textContentType={mode === "in" ? "password" : "newPassword"}
              onSubmitEditing={() => void (mode === "in" ? enter() : join())}
            />
            {problem ? <Text className="text-[15px] text-destructive">{problem}</Text> : null}
            {notice ? <Text className="text-[15px] leading-[21px] text-foreground">{notice}</Text> : null}
            <Button disabled={busy} className={busy ? "opacity-60" : undefined} onPress={() => void (mode === "in" ? enter() : join())}>
              {mode === "in" ? (busy ? "Giriş yapılıyor…" : "Giriş yap") : busy ? "Üyelik oluşturuluyor…" : "Üye ol"}
            </Button>
            {mode === "in" ? (
              <Button variant="ghost" disabled={busy} onPress={() => void forgot()}>
                Şifremi unuttum
              </Button>
            ) : null}
            <Button variant="ghost" onPress={() => void openPrivacy()}>
              Gizlilik politikası
            </Button>
          </View>
        ) : status === "failed" || !account ? (
          <Notice
            title="Hesabınız açılamadı"
            body="İnternet bağlantınızı kontrol edip tekrar deneyin."
            action={{ label: "Tekrar dene", onPress: () => void reload() }}
          />
        ) : (
          <View className="gap-inset">
            <View style={{ backgroundColor: c.brandNavy, borderRadius: 22, padding: space.inset }} className="flex-row items-center gap-inset">
              {account.isAdmin && owner?.photoUrl ? (
                <RemoteImage uri={owner.photoUrl} label="Profil fotoğrafınız" style={{ width: 64, height: 64, borderRadius: 32 }} />
              ) : (
                <Image source={logo} style={{ width: 64, height: 64, borderRadius: 32 }} accessible={false} />
              )}
              <View className="flex-1 gap-inline">
                <Heading size={17} color={c.onBrand}>
                  {account.isAdmin ? (owner?.fullName ?? "") : account.fullName || "Üyeliğiniz"}
                </Heading>
                <Text className="text-[13px]" style={{ color: c.brandGreen }}>
                  {account.isAdmin ? "Uygulama sahibi" : account.email}
                </Text>
              </View>
            </View>

            <View className="overflow-hidden rounded-card bg-card">
              {menu.map((row, index) => (
                <View key={row.href}>
                  {index > 0 ? <View className="ml-[60px] h-hairline bg-border" /> : null}
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push(row.href)}
                    className="min-h-[64px] flex-row items-center gap-inset px-inset py-item active:bg-secondary"
                  >
                    <SymbolView {...symbolProps(row.icon)} size={24} tintColor={c.primary} />
                    <View className="flex-1 gap-inline">
                      <Text className="text-[17px] font-semibold text-foreground">{row.title}</Text>
                      <Text className="text-[13px] text-muted-foreground">{row.detail}</Text>
                    </View>
                    <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
                  </Pressable>
                </View>
              ))}
            </View>

            <Button variant="ghost" onPress={() => void openPrivacy()}>
              Gizlilik politikası
            </Button>
            <Button variant="ghost" onPress={() => void signOut()}>
              Çıkış yap
            </Button>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
