import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ImageUpload, OfferLabels, Ok } from "@/lib/api-schemas/catalog";
import { apiDelete, apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/packages/$id")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updatePackage",
        input: z.object({
          id: z.uuid(),
          name: z.string().trim().min(1).max(150),
          description: z.string().trim().max(4000),
          price: z.number().min(0).max(100_000_000),
          isActive: z.boolean(),
          serviceIds: z.array(z.uuid()).max(200),
          image: ImageUpload.optional(),
          removeImage: z.boolean().optional(),
          ...OfferLabels,
        }),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { requireAdmin, saveImage, removeImage } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const current = await supabase.from("packages").select("image_url").eq("id", input.id).single();
          if (current.error) throw current.error;
          const changesImage = !!input.image || input.removeImage === true;
          const imagePath = input.image ? await saveImage("packages", input.image) : null;
          const { error } = await supabase
            .from("packages")
            .update({
              name: input.name,
              description: input.description,
              price: input.price,
              is_active: input.isActive,
              ...(changesImage ? { image_url: imagePath } : {}),
              ...(input.category !== undefined ? { category: input.category } : {}),
              ...(input.priceUnit !== undefined ? { price_unit: input.priceUnit } : {}),
            })
            .eq("id", input.id);
          if (error) throw error;
          if (changesImage) await removeImage(current.data.image_url);

          const wanted = [...new Set(input.serviceIds)];
          const cleared = await supabase.from("package_services").delete().eq("package_id", input.id);
          if (cleared.error) throw cleared.error;
          if (wanted.length > 0) {
            const links = await supabase
              .from("package_services")
              .insert(wanted.map((service_id) => ({ package_id: input.id, service_id })));
            if (links.error) throw links.error;
          }
          return { ok: true };
        },
      }),
      apiDelete({
        name: "deletePackage",
        input: z.object({ id: z.uuid() }),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { requireAdmin, removeImage } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const { data, error } = await supabase.from("packages").delete().eq("id", input.id).select("image_url");
          if (error) throw error;
          await removeImage(data[0]?.image_url);
          return { ok: true };
        },
      }),
    ),
  },
});
