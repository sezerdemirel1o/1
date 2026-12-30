import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ImageUpload, OfferLabels } from "@/lib/api-schemas/catalog";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/packages")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "createPackage",
        input: z.object({
          name: z.string().trim().min(1).max(150),
          description: z.string().trim().max(4000),
          price: z.number().min(0).max(100_000_000),
          isActive: z.boolean(),
          serviceIds: z.array(z.uuid()).max(200),
          image: ImageUpload.optional(),
          ...OfferLabels,
        }),
        output: z.object({ id: z.uuid() }),
        handler: async ({ input, supabase, userId }) => {
          const { nextSortOrder, requireAdmin, saveImage } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const sortOrder = await nextSortOrder(supabase, "packages");
          const imagePath = input.image ? await saveImage("packages", input.image) : null;
          const { data, error } = await supabase
            .from("packages")
            .insert({
              name: input.name,
              description: input.description,
              price: input.price,
              is_active: input.isActive,
              image_url: imagePath,
              category: input.category ?? "",
              price_unit: input.priceUnit ?? "",
              sort_order: sortOrder,
            })
            .select("id")
            .single();
          if (error) throw error;
          if (input.serviceIds.length > 0) {
            const links = await supabase
              .from("package_services")
              .insert([...new Set(input.serviceIds)].map((service_id) => ({ package_id: data.id, service_id })));
            if (links.error) throw links.error;
          }
          return { id: data.id };
        },
      }),
    ),
  },
});
