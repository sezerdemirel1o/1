import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Catalog } from "@/lib/api-schemas/catalog";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/catalog")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAdminCatalog",
        summary: "Everything the admin manages, hidden services and packages included; isAdmin is false for anyone else",
        output: z.object({ isAdmin: z.boolean(), catalog: Catalog.nullable() }),
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
          if (error) throw error;
          if (data !== true) return { isAdmin: false, catalog: null };
          const { loadCatalog } = await import("@/lib/catalog.server");
          return { isAdmin: true, catalog: await loadCatalog(supabase, true) };
        },
      }),
    ),
  },
});
