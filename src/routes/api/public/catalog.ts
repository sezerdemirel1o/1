import { createFileRoute } from "@tanstack/react-router";

import { Catalog } from "@/lib/api-schemas/catalog";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/catalog")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getCatalog",
        summary: "The owner's public profile, payment details and the published services and packages",
        public: true,
        output: Catalog,
        handler: async ({ supabase }) => {
          const { loadCatalog } = await import("@/lib/catalog.server");
          return loadCatalog(supabase, false);
        },
      }),
    ),
  },
});
