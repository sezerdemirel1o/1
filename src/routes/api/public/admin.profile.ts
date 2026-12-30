import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { ImageUpload, Ok } from "@/lib/api-schemas/catalog";
import { apiHandlers, apiPatch } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/admin/profile")({
  server: {
    handlers: apiHandlers(
      apiPatch({
        name: "updateOwnerProfile",
        input: z.object({
          fullName: z.string().trim().min(1).max(120),
          profession: z.string().trim().max(300),
          education: z.string().trim().max(600),
          about: z.string().trim().max(3000),
          payeeName: z.string().trim().min(1).max(120),
          iban: z.string().trim().min(10).max(40),
          bankName: z.string().trim().min(1).max(80),
          whatsappNumber: z.string().trim().min(10).max(20),
          photo: ImageUpload.optional(),
        }),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { requireAdmin, saveImage, removeImage } = await import("@/lib/catalog.server");
          await requireAdmin(supabase, userId);
          const current = await supabase.from("owner_profile").select("photo_url").eq("id", true).single();
          if (current.error) throw current.error;
          const photoPath = input.photo ? await saveImage("profile", input.photo) : undefined;
          const { error } = await supabase
            .from("owner_profile")
            .update({
              full_name: input.fullName,
              profession: input.profession,
              education: input.education,
              about: input.about,
              payee_name: input.payeeName,
              iban: input.iban.replace(/\s+/g, "").toUpperCase(),
              bank_name: input.bankName,
              whatsapp_number: input.whatsappNumber.replace(/\D/g, "").replace(/^0/, "90"),
              updated_at: new Date().toISOString(),
              ...(photoPath ? { photo_url: photoPath } : {}),
            })
            .eq("id", true);
          if (error) throw error;
          if (photoPath) await removeImage(current.data.photo_url);
          return { ok: true };
        },
      }),
    ),
  },
});
