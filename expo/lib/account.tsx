import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Session } from "@supabase/supabase-js";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getMyAccount, type GetMyAccountOutput, saveMyProfile } from "@/lib/api.gen";
import { isBackendAvailable } from "@/lib/lovable-api";
import { useSession } from "@/lib/supabase-auth";

export type Account = GetMyAccountOutput;

// What a new member typed while signing up, kept until their first sign-in can save it.
const PENDING_KEY = "sec-atlas:yeni-uye";

export async function rememberNewMember(profile: { fullName: string; phone: string }): Promise<void> {
  await AsyncStorage.setItem(PENDING_KEY, JSON.stringify(profile)).catch(() => {});
}

interface AccountState {
  session: Session | null;
  /** "checking" while the session or the membership details are on their way. */
  status: "checking" | "signedOut" | "ready" | "failed";
  account: Account | null;
  reload: () => Promise<void>;
}

const AccountContext = createContext<AccountState>({ session: null, status: "checking", account: null, reload: async () => {} });

export function AccountProvider({ children }: { children: ReactNode }) {
  const { session, loading } = useSession();
  const [account, setAccount] = useState<Account | null>(null);
  const [failed, setFailed] = useState(false);
  const userId = session?.user.id;

  const reload = useCallback(async () => {
    if (!userId || !isBackendAvailable()) return;
    try {
      let next = await getMyAccount();
      if (!next.isAdmin && !next.fullName) {
        const raw = await AsyncStorage.getItem(PENDING_KEY).catch(() => null);
        const pending = raw ? (JSON.parse(raw) as { fullName?: string; phone?: string }) : null;
        if (pending?.fullName) {
          await saveMyProfile({ fullName: pending.fullName, phone: pending.phone ?? "", company: "" });
          next = { ...next, fullName: pending.fullName, phone: pending.phone ?? "" };
        }
      }
      void AsyncStorage.removeItem(PENDING_KEY).catch(() => {});
      setAccount(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [userId]);

  useEffect(() => {
    setAccount(null);
    setFailed(false);
    void reload();
  }, [reload]);

  const value = useMemo<AccountState>(
    () => ({
      session,
      status: loading ? "checking" : !session ? "signedOut" : account ? "ready" : failed ? "failed" : "checking",
      account: session ? account : null,
      reload,
    }),
    [session, loading, account, failed, reload],
  );
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountState {
  return useContext(AccountContext);
}
