import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod/v4";

import { Account, Ok } from "@/lib/api-schemas/catalog";
import { apiDelete, apiError, apiGet, apiHandlers, apiPut } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getMyAccount",
        summary: "The signed-in person's own membership details",
        output: Account,
        handler: async ({ supabase, userId, getUser }) => {
          const [role, profile, user] = await Promise.all([
            supabase.rpc("has_role", { _user_id: userId, _role: "admin" }),
            supabase.from("profiles").select("full_name, phone, company").eq("id", userId).maybeSingle(),
            getUser(),
          ]);
          if (role.error) throw role.error;
          if (profile.error) throw profile.error;
          return {
            isAdmin: role.data === true,
            email: user?.email ?? "",
            fullName: profile.data?.full_name ?? "",
            phone: profile.data?.phone ?? "",
            company: profile.data?.company ?? "",
          };
        },
      }),
      apiPut({
        name: "saveMyProfile",
        input: z.object({
          fullName: z.string().trim().min(3).max(120),
          phone: z.string().trim().max(30),
          company: z.string().trim().max(150),
        }),
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("profiles").upsert({
            id: userId,
            full_name: input.fullName,
            phone: input.phone,
            company: input.company,
            updated_at: new Date().toISOString(),
          });
          if (error) throw error;
          return { ok: true };
        },
      }),
      apiDelete({
        name: "deleteMyAccount",
        summary: "Closes the caller's own membership for good",
        output: Ok,
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
          if (error) throw error;
          if (data === true) throw apiError(403, "Yönetici hesabı uygulamadan silinemez");
          const { deleteMember } = await import("@/lib/catalog.server");
          await deleteMember(userId);
          return { ok: true };
        },
      }),
    ),
  },
});
