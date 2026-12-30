import { z } from "zod/v4";

export const Owner = z.object({
  fullName: z.string(),
  profession: z.string(),
  education: z.string(),
  about: z.string(),
  photoUrl: z.string().nullable(),
  payeeName: z.string(),
  iban: z.string(),
  bankName: z.string(),
  whatsappNumber: z.string(),
});

export const Service = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  deliveryNote: z.string(),
  imageUrl: z.string().nullable(),
  isActive: z.boolean(),
  category: z.string(),
  priceUnit: z.string(),
});

export const Package = z.object({
  id: z.uuid(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  imageUrl: z.string().nullable(),
  isActive: z.boolean(),
  serviceIds: z.array(z.uuid()),
  category: z.string(),
  priceUnit: z.string(),
});

export const Catalog = z.object({ owner: Owner, services: z.array(Service), packages: z.array(Package) });

// A photo picked on the phone, sent inline with the form it belongs to.
export const ImageUpload = z.object({
  base64: z.string().min(1).max(7_000_000),
  mime: z.enum(["image/jpeg", "image/png", "image/webp"]),
});

export const Ok = z.object({ ok: z.boolean() });

export const OrderItem = z.object({
  id: z.uuid(),
  kind: z.string(),
  name: z.string(),
  price: z.number(),
  details: z.string(),
  deliveryRequest: z.string(),
});

export const Order = z.object({
  id: z.uuid(),
  orderNo: z.number(),
  customerName: z.string(),
  customerPhone: z.string(),
  note: z.string(),
  total: z.number(),
  status: z.string(),
  createdAt: z.iso.datetime({ offset: true }),
  items: z.array(OrderItem),
});

// What a signed-in person sees about themselves; isAdmin is true only for the owner.
export const Account = z.object({
  isAdmin: z.boolean(),
  email: z.string(),
  fullName: z.string(),
  phone: z.string(),
  company: z.string(),
});

// The heading a service or package is listed under, and what its price is per ("/ ay").
export const OfferLabels = {
  category: z.string().trim().max(80).optional(),
  priceUnit: z.string().trim().max(30).optional(),
};
