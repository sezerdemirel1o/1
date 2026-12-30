import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { getCatalog, type GetCatalogOutput } from "@/lib/api.gen";

export type Catalog = GetCatalogOutput;
export type Service = Catalog["services"][number];
export type Package = Catalog["packages"][number];
export type Owner = Catalog["owner"];

interface CatalogState {
  data: Catalog | null;
  loading: boolean;
  failed: boolean;
  reload: () => Promise<void>;
}

const CatalogContext = createContext<CatalogState>({ data: null, loading: true, failed: false, reload: async () => {} });

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Catalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      setData(await getCatalog());
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo(() => ({ data, loading, failed, reload }), [data, loading, failed, reload]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogState {
  return useContext(CatalogContext);
}
