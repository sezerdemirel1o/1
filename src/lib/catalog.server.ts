import type { SupabaseClient } from "@supabase/supabase-js";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database } from "@/integrations/supabase/types";
import { apiError } from "@/lib/api-route";

type Db = SupabaseClient<Database>;

const BUCKET = "media";
const WEEK = 60 * 60 * 24 * 7;

// The caller's own client decides whether they are the admin; the admin client never does.
export async function requireAdmin(supabase: Db, userId: string): Promise<void> {
  const { data, error } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw error;
  if (data !== true) throw apiError(403, "Bu işlem için yönetici girişi gerekir");
}

// The bucket is private: pictures of rows the caller may already read get a link that works for a week.
async function signPaths(paths: (string | null)[]): Promise<Map<string, string>> {
  const wanted = [...new Set(paths.filter((p): p is string => !!p))];
  const urls = new Map<string, string>();
  if (wanted.length === 0) return urls;
  const { data, error } = await supabaseAdmin.storage.from(BUCKET).createSignedUrls(wanted, WEEK);
  if (error) throw error;
  for (const row of data) if (row.path && row.signedUrl) urls.set(row.path, row.signedUrl);
  return urls;
}

export async function saveImage(folder: string, image: { base64: string; mime: string }): Promise<string> {
  const bytes = Uint8Array.from(atob(image.base64), (c) => c.charCodeAt(0));
  const ext = image.mime === "image/png" ? "png" : image.mime === "image/webp" ? "webp" : "jpg";
  const path = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, bytes, { contentType: image.mime });
  if (error) throw error;
  return path;
}

export async function removeImage(path: string | null | undefined): Promise<void> {
  if (path) await supabaseAdmin.storage.from(BUCKET).remove([path]);
}

// The table is closed to direct reads; the server hands out only the fields customers need to pay and get in touch.
export function loadOwnerProfile() {
  return supabaseAdmin
    .from("owner_profile")
    .select("full_name, profession, education, about, photo_url, payee_name, iban, bank_name, whatsapp_number")
    .maybeSingle();
}

export async function loadCatalog(supabase: Db, includeInactive: boolean) {
  let servicesQuery = supabase
    .from("services")
    .select("id, name, description, price, delivery_note, image_url, is_active, category, price_unit")
    .order("sort_order")
    .order("created_at")
    .order("id");
  let packagesQuery = supabase
    .from("packages")
    .select("id, name, description, price, image_url, is_active, category, price_unit")
    .order("sort_order")
    .order("created_at")
    .order("id");
  if (!includeInactive) {
    servicesQuery = servicesQuery.eq("is_active", true);
    packagesQuery = packagesQuery.eq("is_active", true);
  }
  const [owner, services, packages, links] = await Promise.all([
    loadOwnerProfile(),
    servicesQuery,
    packagesQuery,
    supabase.from("package_services").select("package_id, service_id"),
  ]);
  if (owner.error) throw owner.error;
  if (services.error) throw services.error;
  if (packages.error) throw packages.error;
  if (links.error) throw links.error;

  const urls = await signPaths([
    owner.data?.photo_url ?? null,
    ...services.data.map((s) => s.image_url),
    ...packages.data.map((p) => p.image_url),
  ]);
  const url = (path: string | null) => (path ? (urls.get(path) ?? null) : null);
  const visible = new Set(services.data.map((s) => s.id));

  return {
    owner: {
      fullName: owner.data?.full_name ?? "",
      profession: owner.data?.profession ?? "",
      education: owner.data?.education ?? "",
      about: owner.data?.about ?? "",
      photoUrl: url(owner.data?.photo_url ?? null),
      payeeName: owner.data?.payee_name ?? "",
      iban: owner.data?.iban ?? "",
      bankName: owner.data?.bank_name ?? "",
      whatsappNumber: owner.data?.whatsapp_number ?? "",
    },
    services: services.data.map((s) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      price: Number(s.price),
      deliveryNote: s.delivery_note,
      imageUrl: url(s.image_url),
      isActive: s.is_active,
      category: s.category,
      priceUnit: s.price_unit,
    })),
    packages: packages.data.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: Number(p.price),
      imageUrl: url(p.image_url),
      isActive: p.is_active,
      category: p.category,
      priceUnit: p.price_unit,
      serviceIds: links.data.filter((l) => l.package_id === p.id && visible.has(l.service_id)).map((l) => l.service_id),
    })),
  };
}

// One payment notification per call, at most 10 an hour from one member.
export async function takeOrderSlot(userId: string): Promise<void> {
  const { data, error } = await supabaseAdmin.rpc("take_request_slot", {
    _key: `order:${userId}`,
    _limit: 10,
    _window: "1 hour",
  });
  if (error) throw error;
  if (data !== true) throw apiError(429, "Çok fazla bildirim gönderildi. Lütfen daha sonra tekrar deneyin.");
}

export async function insertOrder(order: {
  userId: string;
  customerName: string;
  customerPhone: string;
  note: string;
  total: number;
  lines: { kind: string; itemId: string; name: string; price: number; details: string; deliveryRequest: string }[];
}): Promise<number> {
  const { data, error } = await supabaseAdmin
    .from("orders")
    .insert({
      user_id: order.userId,
      customer_name: order.customerName,
      customer_phone: order.customerPhone,
      note: order.note,
      total: order.total,
    })
    .select("id, order_no")
    .single();
  if (error) throw error;
  const { error: itemsError } = await supabaseAdmin.from("order_items").insert(
    order.lines.map((l) => ({
      order_id: data.id,
      kind: l.kind,
      item_id: l.itemId,
      name: l.name,
      price: l.price,
      details: l.details,
      delivery_request: l.deliveryRequest,
    })),
  );
  if (itemsError) {
    await supabaseAdmin.from("orders").delete().eq("id", data.id);
    throw itemsError;
  }
  return data.order_no;
}

const ORDER_COLUMNS =
  "id, order_no, customer_name, customer_phone, note, total, status, created_at, order_items(id, kind, name, price, details, delivery_request)";

// Row-level security decides which orders come back: all of them for the owner, a member's own otherwise.
export async function loadOrders(supabase: Db, ownerId?: string) {
  let query = supabase.from("orders").select(ORDER_COLUMNS).order("created_at", { ascending: false }).order("id").limit(200);
  if (ownerId) query = query.eq("user_id", ownerId);
  const { data, error } = await query;
  if (error) throw error;
  return data.map((o) => ({
    id: o.id,
    orderNo: o.order_no,
    customerName: o.customer_name,
    customerPhone: o.customer_phone,
    note: o.note,
    total: Number(o.total),
    status: o.status,
    createdAt: new Date(o.created_at).toISOString(),
    items: o.order_items.map((i) => ({
      id: i.id,
      kind: i.kind,
      name: i.name,
      price: Number(i.price),
      details: i.details,
      deliveryRequest: i.delivery_request,
    })),
  }));
}

// New services and packages go to the end of the list customers see.
export async function nextSortOrder(supabase: Db, table: "services" | "packages"): Promise<number> {
  const { data, error } =
    table === "services"
      ? await supabase.from("services").select("sort_order").order("sort_order", { ascending: false }).limit(1)
      : await supabase.from("packages").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  if (error) throw error;
  return (data[0]?.sort_order ?? 0) + 1;
}

// Closing a membership keeps the payment records the owner needs, without the link to the person.
export async function deleteMember(userId: string): Promise<void> {
  const { error } = await supabaseAdmin.from("orders").update({ user_id: null }).eq("user_id", userId);
  if (error) throw error;
  const removed = await supabaseAdmin.auth.admin.deleteUser(userId);
  if (removed.error) throw removed.error;
}

// Links a person opens in a browser start with the published site.
export function siteUrl(request: Request, path: string): string {
  const base = process.env["LOVABLE_SITE_URL"] || new URL(request.url).origin;
  return `${base.replace(/\/$/, "")}${path}`;
}
