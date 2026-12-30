import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Order } from "@/lib/api-schemas/catalog";
import { apiGet, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/orders/mine")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyOrders",
        summary: "The signed-in member's own payment notifications, newest first",
        output: z.object({ orders: z.array(Order) }),
        handler: async ({ supabase, userId }) => {
          const { loadOrders } = await import("@/lib/catalog.server");
          return { orders: await loadOrders(supabase, userId) };
        },
      }),
    ),
  },
});
