// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface CreatePackageInput {
  name: string;
  description: string;
  price: number;
  isActive: boolean;
  /**
   * @maxItems 200
   */
  serviceIds: string[];
  image?: {
    base64: string;
    mime: "image/jpeg" | "image/png" | "image/webp";
  };
  category?: string;
  priceUnit?: string;
}
export interface CreatePackageOutput {
  id: string;
}
export function createPackage(input: CreatePackageInput): Promise<CreatePackageOutput> {
  return api.post<CreatePackageOutput>(`/api/public/admin/packages`, input);
}

export interface CreateServiceInput {
  name: string;
  description: string;
  price: number;
  deliveryNote: string;
  isActive: boolean;
  image?: {
    base64: string;
    mime: "image/jpeg" | "image/png" | "image/webp";
  };
  category?: string;
  priceUnit?: string;
}
export interface CreateServiceOutput {
  id: string;
}
export function createService(input: CreateServiceInput): Promise<CreateServiceOutput> {
  return api.post<CreateServiceOutput>(`/api/public/admin/services`, input);
}

export interface DeleteMyAccountOutput {
  ok: boolean;
}
/** Closes the caller's own membership for good */
export function deleteMyAccount(): Promise<DeleteMyAccountOutput> {
  return api.delete<DeleteMyAccountOutput>(`/api/public/account`);
}

export interface DeleteOrderInput {
  id: string;
}
export interface DeleteOrderOutput {
  ok: boolean;
}
export function deleteOrder(input: DeleteOrderInput): Promise<DeleteOrderOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteOrderOutput>(`/api/public/orders/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeletePackageInput {
  id: string;
}
export interface DeletePackageOutput {
  ok: boolean;
}
export function deletePackage(input: DeletePackageInput): Promise<DeletePackageOutput> {
  const { id, ...rest } = input;
  return api.delete<DeletePackageOutput>(`/api/public/admin/packages/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface DeleteServiceInput {
  id: string;
}
export interface DeleteServiceOutput {
  ok: boolean;
}
export function deleteService(input: DeleteServiceInput): Promise<DeleteServiceOutput> {
  const { id, ...rest } = input;
  return api.delete<DeleteServiceOutput>(`/api/public/admin/services/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface GetAdminCatalogOutput {
  isAdmin: boolean;
  catalog: {
    owner: {
      fullName: string;
      profession: string;
      education: string;
      about: string;
      photoUrl: string | null;
      payeeName: string;
      iban: string;
      bankName: string;
      whatsappNumber: string;
    };
    services: {
      id: string;
      name: string;
      description: string;
      price: number;
      deliveryNote: string;
      imageUrl: string | null;
      isActive: boolean;
      category: string;
      priceUnit: string;
    }[];
    packages: {
      id: string;
      name: string;
      description: string;
      price: number;
      imageUrl: string | null;
      isActive: boolean;
      serviceIds: string[];
      category: string;
      priceUnit: string;
    }[];
  } | null;
}
/** Everything the admin manages, hidden services and packages included; isAdmin is false for anyone else */
export function getAdminCatalog(): Promise<GetAdminCatalogOutput> {
  return api.get<GetAdminCatalogOutput>(`/api/public/admin/catalog`);
}

export interface GetCatalogOutput {
  owner: {
    fullName: string;
    profession: string;
    education: string;
    about: string;
    photoUrl: string | null;
    payeeName: string;
    iban: string;
    bankName: string;
    whatsappNumber: string;
  };
  services: {
    id: string;
    name: string;
    description: string;
    price: number;
    deliveryNote: string;
    imageUrl: string | null;
    isActive: boolean;
    category: string;
    priceUnit: string;
  }[];
  packages: {
    id: string;
    name: string;
    description: string;
    price: number;
    imageUrl: string | null;
    isActive: boolean;
    serviceIds: string[];
    category: string;
    priceUnit: string;
  }[];
}
/** The owner's public profile, payment details and the published services and packages */
export function getCatalog(): Promise<GetCatalogOutput> {
  return api.get<GetCatalogOutput>(`/api/public/catalog`);
}

export interface GetLinksOutput {
  privacyUrl: string;
  resetPasswordUrl: string;
}
/** The web pages the app sends people to */
export function getLinks(): Promise<GetLinksOutput> {
  return api.get<GetLinksOutput>(`/api/public/links`);
}

export interface GetMyAccountOutput {
  isAdmin: boolean;
  email: string;
  fullName: string;
  phone: string;
  company: string;
}
/** The signed-in person's own membership details */
export function getMyAccount(): Promise<GetMyAccountOutput> {
  return api.get<GetMyAccountOutput>(`/api/public/account`);
}

export interface ListMyOrdersOutput {
  orders: {
    id: string;
    orderNo: number;
    customerName: string;
    customerPhone: string;
    note: string;
    total: number;
    status: string;
    createdAt: string;
    items: {
      id: string;
      kind: string;
      name: string;
      price: number;
      details: string;
      deliveryRequest: string;
    }[];
  }[];
}
/** The signed-in member's own payment notifications, newest first */
export function listMyOrders(): Promise<ListMyOrdersOutput> {
  return api.get<ListMyOrdersOutput>(`/api/public/orders/mine`);
}

export interface ListOrdersOutput {
  orders: {
    id: string;
    orderNo: number;
    customerName: string;
    customerPhone: string;
    note: string;
    total: number;
    status: string;
    createdAt: string;
    items: {
      id: string;
      kind: string;
      name: string;
      price: number;
      details: string;
      deliveryRequest: string;
    }[];
  }[];
}
/** The admin's payment notifications, newest first */
export function listOrders(): Promise<ListOrdersOutput> {
  return api.get<ListOrdersOutput>(`/api/public/orders`);
}

export interface SaveMyProfileInput {
  fullName: string;
  phone: string;
  company: string;
}
export interface SaveMyProfileOutput {
  ok: boolean;
}
export function saveMyProfile(input: SaveMyProfileInput): Promise<SaveMyProfileOutput> {
  return api.put<SaveMyProfileOutput>(`/api/public/account`, input);
}

export interface SubmitOrderInput {
  customerName: string;
  customerPhone: string;
  note: string;
  /**
   * @minItems 1
   * @maxItems 40
   */
  items: {
    kind: "service" | "package";
    id: string;
    details: string;
    deliveryRequest: string;
  }[];
}
export interface SubmitOrderOutput {
  orderNo: number;
  total: number;
  whatsappUrl: string;
}
/** A member reports a bank transfer for the services they picked */
export function submitOrder(input: SubmitOrderInput): Promise<SubmitOrderOutput> {
  return api.post<SubmitOrderOutput>(`/api/public/orders`, input);
}

export interface UpdateOrderStatusInput {
  id: string;
  status: "pending" | "confirmed" | "rejected";
}
export interface UpdateOrderStatusOutput {
  ok: boolean;
}
export function updateOrderStatus(input: UpdateOrderStatusInput): Promise<UpdateOrderStatusOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateOrderStatusOutput>(`/api/public/orders/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateOwnerProfileInput {
  fullName: string;
  profession: string;
  education: string;
  about: string;
  payeeName: string;
  iban: string;
  bankName: string;
  whatsappNumber: string;
  photo?: {
    base64: string;
    mime: "image/jpeg" | "image/png" | "image/webp";
  };
}
export interface UpdateOwnerProfileOutput {
  ok: boolean;
}
export function updateOwnerProfile(input: UpdateOwnerProfileInput): Promise<UpdateOwnerProfileOutput> {
  return api.patch<UpdateOwnerProfileOutput>(`/api/public/admin/profile`, input);
}

export interface UpdatePackageInput {
  id: string;
  name: string;
  description: string;
  price: number;
  isActive: boolean;
  /**
   * @maxItems 200
   */
  serviceIds: string[];
  image?: {
    base64: string;
    mime: "image/jpeg" | "image/png" | "image/webp";
  };
  removeImage?: boolean;
  category?: string;
  priceUnit?: string;
}
export interface UpdatePackageOutput {
  ok: boolean;
}
export function updatePackage(input: UpdatePackageInput): Promise<UpdatePackageOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdatePackageOutput>(`/api/public/admin/packages/${encodeURIComponent(String(id))}`, rest);
}

export interface UpdateServiceInput {
  id: string;
  name: string;
  description: string;
  price: number;
  deliveryNote: string;
  isActive: boolean;
  image?: {
    base64: string;
    mime: "image/jpeg" | "image/png" | "image/webp";
  };
  removeImage?: boolean;
  category?: string;
  priceUnit?: string;
}
export interface UpdateServiceOutput {
  ok: boolean;
}
export function updateService(input: UpdateServiceInput): Promise<UpdateServiceOutput> {
  const { id, ...rest } = input;
  return api.patch<UpdateServiceOutput>(`/api/public/admin/services/${encodeURIComponent(String(id))}`, rest);
}
