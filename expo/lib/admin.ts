import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { ApiError, getAdminCatalog, type GetAdminCatalogOutput } from "@/lib/api.gen";

export type AdminCatalog = NonNullable<GetAdminCatalogOutput["catalog"]>;

// The owner signs in with a user name; the account behind it is an address nobody reads.
export function adminEmail(username: string): string | null {
  const name = username.trim().toLowerCase();
  return /^[a-z0-9._-]{3,40}$/.test(name) ? `${name}@yonetici.secatlas.app` : null;
}

export type AdminLoad =
  | { state: "loading" }
  | { state: "denied" }
  | { state: "failed" }
  | { state: "ready"; catalog: AdminCatalog };

/** Everything the admin manages, read again each time the screen comes into view. */
export function useAdminCatalog(): { load: AdminLoad; reload: () => Promise<void> } {
  const [load, setLoad] = useState<AdminLoad>({ state: "loading" });
  const reload = useCallback(async () => {
    try {
      const result = await getAdminCatalog();
      setLoad(result.isAdmin && result.catalog ? { state: "ready", catalog: result.catalog } : { state: "denied" });
    } catch (error) {
      const status = error instanceof ApiError ? error.status : 0;
      setLoad({ state: status === 401 || status === 403 ? "denied" : "failed" });
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );
  return { load, reload };
}
