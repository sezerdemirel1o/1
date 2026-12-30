import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Order } from "@/lib/api-schemas/catalog";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { buildOrderMessage, orderTotal, whatsappLink } from "@/lib/order-message";

const text = (max: number) => z.string().trim().max(max);

export const Route = createFileRoute("/api/public/orders")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listOrders",
        summary: "The admin's payment notifications, newest first",
        output: z.object({ orders: z.array(Order) }),
        handler: async ({ supabase, userId }) => {
          const { loadOrders, requireAdmin } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          return { orders: await loadOrders(supabase) };
        },
      }),
      // Members only: it only ever reaches the owner, is rate-limited, and prices come from the database.
      apiPost({
        name: "submitOrder",
        summary: "A member reports a bank transfer for the services they picked",
        input: z.object({
          customerName: text(120).min(3),
          customerPhone: text(30),
          note: text(1000),
          items: z
            .array(
              z.object({
                kind: z.enum(["service", "package"]),
                id: z.uuid(),
                details: text(2000),
                deliveryRequest: text(200),
              }),
            )
            .min(1)
            .max(40),
        }),
        output: z.object({ orderNo: z.number(), total: z.number(), whatsappUrl: z.string() }),
        handler: async ({ input, supabase, userId }) => {
          const { insertOrder, loadOwnerProfile, takeOrderSlot } = await import("@/lib/catalog.server");
          await takeOrderSlot(userId);

          const ids = (kind: "service" | "package") => input.items.filter((i) => i.kind === kind).map((i) => i.id);
          const [services, packages, owner] = await Promise.all([
            supabase.from("services").select("id, name, price").eq("is_active", true).in("id", ids("service")),
            supabase.from("packages").select("id, name, price").eq("is_active", true).in("id", ids("package")),
            loadOwnerProfile(),
          ]);
          if (services.error) throw services.error;
          if (packages.error) throw packages.error;
          if (owner.error) throw owner.error;

          const lines = input.items.map((item) => {
            const row = (item.kind === "service" ? services.data : packages.data).find((r) => r.id === item.id);
            if (!row) throw apiError(400, "Seçtiğiniz hizmetlerden biri artık sunulmuyor. Lütfen seçiminizi güncelleyin.");
            return {
              kind: item.kind,
              itemId: item.id,
              name: row.name,
              price: Number(row.price),
              details: item.details,
              deliveryRequest: item.deliveryRequest,
            };
          });
          const total = orderTotal(lines);
          const orderNo = await insertOrder({
            userId,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            note: input.note,
            total,
            lines,
          });
          const message = buildOrderMessage({
            orderNo,
            customerName: input.customerName,
            customerPhone: input.customerPhone,
            note: input.note,
            lines,
          });
          return { orderNo, total, whatsappUrl: whatsappLink(owner.data?.whatsapp_number ?? "", message) };
        },
      }),
    ),
  },
});
