import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ImageUpload, OfferLabels } from "@/lib/api-schemas/catalog";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/services")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createService",
        input: z.object({
          name: z.string().trim().min(1).max(150),
          description: z.string().trim().max(4000),
          price: z.number().min(0).max(100_000_000),
          deliveryNote: z.string().trim().max(200),
          isActive: z.boolean(),
          image: ImageUpload.optional(),
          ...OfferLabels,
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          const { nextSortOrder, requireAdmin, saveImage } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const sortOrder = await nextSortOrder(supabase, "services");
          const imagePath = input.image ? await saveImage("services", input.image) : null;
          const { data, error } = await supabase
            .from("services")
            .insert({
              name: input.name,
              description: input.description,
              price: input.price,
              delivery_note: input.deliveryNote,
              is_active: input.isActive,
              image_url: imagePath,
              category: input.category ?? "",
              price_unit: input.priceUnit ?? "",
              sort_order: sortOrder,
            })
            .select("id")
            .single();
          if (error) throw error;
          return { id: data.id };
        },
      }),
    ),
  },
});
