import type { FactorySlug, OpeningType, Product } from "./types";

/** Верхняя граница цены для URL-параметров по умолчанию */
export const PRICE_MIN = 0;
export const PRICE_MAX = 100000;

export type SortOption =
  | "popular"
  | "in-stock"
  | "pre-order"
  | "price-asc"
  | "price-desc"
  | "discount"
  | "name";

export const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "popular", label: "Сначала популярные" },
  { value: "in-stock", label: "Сначала в наличии" },
  { value: "pre-order", label: "Сначала под заказ" },
  { value: "price-asc", label: "Цена: по возрастанию" },
  { value: "price-desc", label: "Цена: по убыванию" },
  { value: "discount", label: "Сначала со скидкой" },
  { value: "name", label: "По названию" },
];

export const PAGE_SIZE = 9;

export type CatalogFilterState = {
  factory: FactorySlug[];
  collection: string[];
  material: string[];
  coating: string[];
  color: string[];
  width: number[];
  height: number[];
  opening: OpeningType[];
  minPrice: number;
  maxPrice: number;
  discountOnly: boolean;
  inStockOnly: boolean;
  sort: SortOption;
  page: number;
};

export const DEFAULT_FILTERS: CatalogFilterState = {
  factory: [],
  collection: [],
  material: [],
  coating: [],
  color: [],
  width: [],
  height: [],
  opening: [],
  minPrice: PRICE_MIN,
  maxPrice: PRICE_MAX,
  discountOnly: false,
  inStockOnly: false,
  sort: "popular",
  page: 1,
};

type RawParams = Record<string, string | string[] | undefined>;

function rawList(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function toNumber(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

export function parseCatalogFilters(sp: RawParams): CatalogFilterState {
  const sort = rawList(sp.sort)[0] as SortOption | undefined;
  return {
    factory: rawList(sp.factory) as FactorySlug[],
    collection: rawList(sp.collection),
    material: rawList(sp.material),
    coating: rawList(sp.coating),
    color: rawList(sp.color),
    width: rawList(sp.width).map(Number).filter(Number.isFinite),
    height: rawList(sp.height).map(Number).filter(Number.isFinite),
    opening: rawList(sp.opening) as OpeningType[],
    minPrice: toNumber(rawList(sp.minPrice)[0], PRICE_MIN),
    maxPrice: toNumber(rawList(sp.maxPrice)[0], PRICE_MAX),
    discountOnly: rawList(sp.discount)[0] === "1",
    inStockOnly: rawList(sp.stock)[0] === "1",
    sort: SORT_OPTIONS.some((o) => o.value === sort) ? sort! : "popular",
    page: Math.max(1, toNumber(rawList(sp.page)[0], 1)),
  };
}

export function buildCatalogQuery(
  state: CatalogFilterState,
  overrides: Partial<CatalogFilterState> = {}
): string {
  const f = { ...state, ...overrides };
  const params = new URLSearchParams();
  const add = (key: string, values: (string | number)[]) =>
    values.forEach((v) => params.append(key, String(v)));

  add("factory", f.factory);
  add("collection", f.collection);
  add("material", f.material);
  add("coating", f.coating);
  add("color", f.color);
  add("width", f.width);
  add("height", f.height);
  add("opening", f.opening);
  if (f.minPrice > PRICE_MIN) params.set("minPrice", String(f.minPrice));
  if (f.maxPrice < PRICE_MAX) params.set("maxPrice", String(f.maxPrice));
  if (f.discountOnly) params.set("discount", "1");
  if (f.inStockOnly) params.set("stock", "1");
  if (f.sort !== "popular") params.set("sort", f.sort);
  if (f.page > 1) params.set("page", String(f.page));
  return params.toString();
}

/** Правильная форма слова «модель»: 1 модель / 2 модели / 5 моделей */
export function pluralModels(n: number) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "модель";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
    return "модели";
  return "моделей";
}

export type FilterCounts = {
  factory: Record<string, number>;
  collection: Record<string, number>;
  material: Record<string, number>;
  coating: Record<string, number>;
  color: Record<string, number>;
  opening: Record<string, number>;
};

/** Сколько товаров в каталоге соответствует каждому значению фильтра */
export function computeFilterCounts(products: Product[]): FilterCounts {
  const counts: FilterCounts = {
    factory: {},
    collection: {},
    material: {},
    coating: {},
    color: {},
    opening: {},
  };
  for (const p of products) {
    counts.factory[p.factory] = (counts.factory[p.factory] ?? 0) + 1;
    counts.collection[p.collection] =
      (counts.collection[p.collection] ?? 0) + 1;
    counts.material[p.material] = (counts.material[p.material] ?? 0) + 1;
    counts.coating[p.coating] = (counts.coating[p.coating] ?? 0) + 1;
    for (const color of p.colors)
      counts.color[color] = (counts.color[color] ?? 0) + 1;
    for (const opening of p.opening ?? [])
      counts.opening[opening] = (counts.opening[opening] ?? 0) + 1;
  }
  return counts;
}

export function applyCatalogFilters(
  products: Product[],
  f: CatalogFilterState
): Product[] {
  const list = products.filter((p) => {
    if (f.factory.length > 0 && !f.factory.includes(p.factory)) return false;
    if (f.collection.length > 0 && !f.collection.includes(p.collection))
      return false;
    if (f.material.length > 0 && !f.material.includes(p.material)) return false;
    if (f.coating.length > 0 && !f.coating.includes(p.coating)) return false;
    if (
      f.color.length > 0 &&
      !p.colors.some((c) => f.color.includes(c))
    )
      return false;
    if (f.width.length > 0 && !p.sizes.some((s) => f.width.includes(s.width)))
      return false;
    if (
      f.height.length > 0 &&
      !p.sizes.some((s) => f.height.includes(s.height))
    )
      return false;
    if (
      f.opening.length > 0 &&
      !f.opening.some((o) => (p.opening ?? []).includes(o))
    )
      return false;
    if (p.price < f.minPrice || p.price > f.maxPrice) return false;
    if (f.discountOnly && !(p.discountPercent && p.discountPercent > 0))
      return false;
    if (f.inStockOnly && !p.inStock) return false;
    return true;
  });

  switch (f.sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "discount":
      return list.sort(
        (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)
      );
    case "name":
      return list.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    case "in-stock":
      return list.sort(
        (a, b) =>
          Number(b.inStock ?? false) - Number(a.inStock ?? false) ||
          a.price - b.price
      );
    case "pre-order":
      return list.sort(
        (a, b) =>
          Number(a.inStock ?? false) - Number(b.inStock ?? false) ||
          a.price - b.price
      );
    default:
      return list.sort(
        (a, b) =>
          Number(b.popular ?? false) - Number(a.popular ?? false) ||
          a.price - b.price
      );
  }
}
