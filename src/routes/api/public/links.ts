import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getLinks",
        summary: "The web pages the app sends people to",
        public: true,
        output: z.object({ privacyUrl: z.string(), resetPasswordUrl: z.string() }),
        handler: async ({ request }) => {
          const { siteUrl } = await import("@/lib/catalog.server");
          return { privacyUrl: siteUrl(request, "/privacy"), resetPasswordUrl: siteUrl(request, "/reset-password") };
        },
      }),
    ),
  },
});
