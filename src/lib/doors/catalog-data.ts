import {
  ACCESSORIES,
  COLLECTIONS as DEMO_COLLECTIONS,
  PRODUCTS as DEMO_PRODUCTS,
  SERVICES,
} from "./data";
import { loadImported } from "./store";
import type { Collection, Product } from "./types";

/**
 * Объединяет демо-товары с импортированными из выгрузки Браво.
 * Демо-товары всегда присутствуют в каталоге — импортированные
 * добавляются сверху без дублей по ID. Так двери обеих фабрик
 * гарантированно видны, даже если серверный кэш импорта устарел.
 */
export async function getAllProducts(): Promise<Product[]> {
  const imported = await loadImported();
  const demoIds = new Set(DEMO_PRODUCTS.map((p) => p.id));

  return [
    ...DEMO_PRODUCTS,
    ...imported.products.filter((p) => !demoIds.has(p.id)),
  ];
}

export async function getAllCollections(): Promise<Collection[]> {
  const imported = await loadImported();
  const demoKeys = new Set(
    DEMO_COLLECTIONS.map((c) => `${c.factory}-${c.name}`)
  );

  return [
    ...DEMO_COLLECTIONS,
    ...imported.collections.filter(
      (c) => !demoKeys.has(`${c.factory}-${c.name}`)
    ),
  ];
}

export async function getProductBySlug(
  slug: string
): Promise<Product | undefined> {
  const products = await getAllProducts();
  return products.find((p) => p.slug === slug);
}

export { ACCESSORIES, SERVICES };
