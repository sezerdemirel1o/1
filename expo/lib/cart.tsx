import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartKind = "service" | "package";

export interface CartItem {
  kind: CartKind;
  id: string;
  // What the customer wants from this service, in their own words.
  details: string;
  // When they would like it delivered.
  delivery: string;
}

interface CartState {
  items: CartItem[];
  has: (kind: CartKind, id: string) => boolean;
  toggle: (kind: CartKind, id: string) => void;
  remove: (kind: CartKind, id: string) => void;
  update: (kind: CartKind, id: string, patch: Partial<Pick<CartItem, "details" | "delivery">>) => void;
  clear: () => void;
}

const KEY = "sec-atlas:paketim";
const same = (item: CartItem, kind: CartKind, id: string) => item.kind === kind && item.id === id;

const CartContext = createContext<CartState | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setItems(JSON.parse(raw) as CartItem[]);
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) void AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {});
  }, [items, ready]);

  const has = useCallback((kind: CartKind, id: string) => items.some((i) => same(i, kind, id)), [items]);
  const toggle = useCallback((kind: CartKind, id: string) => {
    setItems((list) =>
      list.some((i) => same(i, kind, id))
        ? list.filter((i) => !same(i, kind, id))
        : [...list, { kind, id, details: "", delivery: "" }],
    );
  }, []);
  const remove = useCallback((kind: CartKind, id: string) => {
    setItems((list) => list.filter((i) => !same(i, kind, id)));
  }, []);
  const update = useCallback<CartState["update"]>((kind, id, patch) => {
    setItems((list) => list.map((i) => (same(i, kind, id) ? { ...i, ...patch } : i)));
  }, []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => ({ items, has, toggle, remove, update, clear }), [items, has, toggle, remove, update, clear]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartState {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart needs CartProvider");
  return cart;
}
