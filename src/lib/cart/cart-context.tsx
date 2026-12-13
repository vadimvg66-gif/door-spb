"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem } from "@/lib/doors/types";
import { ACCESSORIES, PRODUCTS, SERVICES } from "@/lib/doors/data";

const STORAGE_KEY = "door-store-cart";

/** Дополняет старые позиции корзины данными товара для отображения */
function migrateItems(items: CartItem[]): CartItem[] {
  return items
    .map((item) => {
      if (item.product) return item;
      const found = PRODUCTS.find((p) => p.id === item.productId);
      return {
        ...item,
        product: found
          ? {
              name: found.name,
              factory: found.factory,
              collection: found.collection,
              image: found.images[0] ?? "",
            }
          : { name: "Позиция каталога", factory: "bravo", collection: "", image: "" },
      };
    });
}

type CartContextValue = {
  items: CartItem[];
  count: number;
  addItem: (item: CartItem) => void;
  removeItem: (key: string) => void;
  toggleAccessory: (key: string, accessoryId: string) => void;
  toggleService: (key: string, serviceId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(migrateItems(JSON.parse(raw) as CartItem[]));
    } catch {
      // повреждённое состояние корзины игнорируем
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // нет доступа к localStorage — корзина живёт в памяти
    }
  }, [items]);

  const addItem = useCallback((item: CartItem) => {
    setItems((prev) =>
      prev.some((i) => i.key === item.key) ? prev : [...prev, item]
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const toggleAccessory = useCallback(
    (key: string, accessoryId: string) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.key !== key) return item;
          const has = item.accessories.some((a) => a.id === accessoryId);
          const acc = ACCESSORIES.find((a) => a.id === accessoryId);
          if (!acc) return item;
          return {
            ...item,
            accessories: has
              ? item.accessories.filter((a) => a.id !== accessoryId)
              : [
                  ...item.accessories,
                  { id: acc.id, name: acc.name, price: acc.price },
                ],
          };
        })
      );
    },
    []
  );

  const toggleService = useCallback((key: string, serviceId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const has = item.services.some((s) => s.id === serviceId);
        const srv = SERVICES.find((s) => s.id === serviceId);
        if (!srv) return item;
        return {
          ...item,
          services: has
            ? item.services.filter((s) => s.id !== serviceId)
            : [
                ...item.services,
                {
                  id: srv.id,
                  name: srv.name,
                  price: srv.price,
                  unit: srv.unit,
                },
              ],
        };
      })
    );
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count: items.length,
      addItem,
      removeItem,
      toggleAccessory,
      toggleService,
      clear,
    }),
    [items, addItem, removeItem, toggleAccessory, toggleService, clear]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}

export function useCartCount() {
  return useCart().count;
}

export function itemDoorTotal(item: CartItem) {
  return item.basePrice + item.accessories.reduce((sum, a) => sum + a.price, 0);
}

export function itemServiceTotal(item: CartItem) {
  return item.services.reduce((sum, s) => sum + s.price, 0);
}

export function itemTotal(item: CartItem) {
  return itemDoorTotal(item) + itemServiceTotal(item);
}

export function cartTotal(items: CartItem[]) {
  return items.reduce((sum, item) => sum + itemTotal(item), 0);
}
