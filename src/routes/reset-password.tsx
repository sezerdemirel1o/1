import { createFileRoute } from "@tanstack/react-router";
import { type FormEvent, useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Şifre Yenileme | SEÇ Atlas" }, { name: "robots", content: "noindex" }] }),
  component: ResetPassword,
});

// Opened from the e-mail a member asks for in the phone app; the link signs them in only to set a new password.
function ResetPassword() {
  const [ready, setReady] = useState<"checking" | "yes" | "no">("checking");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady("yes");
    });
    supabase.auth.getSession().then(({ data: current }) => setReady((v) => (current.session ? "yes" : v === "yes" ? "yes" : "no")));
    return () => data.subscription.unsubscribe();
  }, []);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      setProblem("Şifreniz en az 8 karakter olmalı.");
      return;
    }
    setBusy(true);
    setProblem(null);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setProblem(
        error.code === "weak_password"
          ? "Bu şifre çok yaygın veya zayıf. Lütfen daha güçlü bir şifre seçin."
          : "Şifreniz değiştirilemedi. Bağlantının süresi dolmuş olabilir; uygulamadan yeniden isteyin.",
      );
      return;
    }
    await supabase.auth.signOut();
    setDone(true);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0F2A43] px-6 py-10">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-[#0F2A43]">
        <p className="text-sm font-semibold text-[#0B7A55]">SEÇ Atlas</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Yeni şifre belirleyin</h1>
        {done ? (
          <p className="mt-4 text-base leading-7">Şifreniz değiştirildi. Uygulamaya dönüp yeni şifrenizle giriş yapabilirsiniz.</p>
        ) : ready === "checking" ? (
          <p className="mt-4 text-base">Bağlantı kontrol ediliyor…</p>
        ) : ready === "no" ? (
          <p className="mt-4 text-base leading-7">
            Bu bağlantı geçersiz veya süresi dolmuş. Uygulamada “Şifremi unuttum” seçeneğiyle yeni bir bağlantı isteyin.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-4">
            <label className="block text-sm font-semibold">
              Yeni şifreniz
              <input
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 block h-12 w-full rounded-xl border border-[#0F2A43]/25 px-3 text-base outline-hidden focus:border-[#0F2A43] focus:ring-3 focus:ring-[#34D399]/40"
              />
            </label>
            {problem ? <p className="text-sm text-[#B42318]">{problem}</p> : null}
            <button
              type="submit"
              disabled={busy}
              className="h-12 w-full rounded-xl bg-[#0F2A43] text-base font-semibold text-white disabled:opacity-60"
            >
              {busy ? "Kaydediliyor…" : "Şifremi değiştir"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
