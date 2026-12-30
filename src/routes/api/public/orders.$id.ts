import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Ok } from "@/lib/api-schemas/catalog";
import { apiDelete, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/orders/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateOrderStatus",
        input: z.object({ id: z.uuid(), status: z.enum(["pending", "confirmed", "rejected"]) }),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { requireAdmin } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const { error } = await supabase.from("orders").update({ status: input.status }).eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
      apiDelete({
        name: "deleteOrder",
        input: z.object({ id: z.uuid() }),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { requireAdmin } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const { error } = await supabase.from("orders").delete().eq("id", input.id);
          if (error) throw error;
          return { ok: true };
        },
      }),
    ),
  },
});
