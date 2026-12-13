import type {
  Collection,
  FactorySlug,
  OpeningType,
  Product,
  Size,
} from "./types";

type RawCategory = {
  id: number;
  title: string;
  parent_id: number | null;
};

type RawColor = {
  id: number;
  title: string;
  picture?: string;
};

type RawPropertyDef = {
  id: number;
  title?: string;
  name?: string;
};

type RawPropertyValue = {
  id: number;
  value?: string;
  title?: string;
  name?: string;
};

type RawProduct = Record<string, unknown>;

export type BravoExport = {
  categories?: RawCategory[];
  colors?: RawColor[];
  properties?: unknown;
  property_values?: unknown;
  values?: unknown;
  propertyValues?: unknown;
  products?: unknown;
  items?: unknown;
  goods?: unknown;
  data?: unknown;
  catalog?: unknown;
  [key: string]: unknown;
};

export type ParseStats = {
  total: number;
  parsed: number;
  skipped: number;
  skipReasons: Record<string, number>;
};

export type ParseResult = {
  products: Product[];
  collections: Collection[];
  errors: string[];
  stats: ParseStats;
  debug: {
    firstDoorRaw: Record<string, unknown> | null;
    categoryDistribution: Array<{
      categoryId: number;
      title: string;
      count: number;
      isDoor: boolean;
    }>;
    resolvedProperties?: Array<{
      propertyId: number;
      propertyName: string;
      valueId: number | null;
      valueText: string;
    }>;
    topLevelKeys?: string[];
    propertyMapSizes?: { defs: number; values: number };
    allPropertyNames?: Array<{ id: number; name: string }>;
    labelDistribution?: Array<{ label: string; count: number }>;
    allDoorFields?: string[];
    topLevelArrayShapes?: Array<{
      key: string;
      length: number;
      firstItemFields?: string[];
    }>;
    stockKeywordHits?: Array<{
      source: string;
      field: string;
      sampleValues: string[];
      count: number;
    }>;
  };
};

/** id категории «Межкомнатные двери» в выгрузке Браво */
const INTERIOR_DOORS_CATEGORY_ID = 3;

const STANDARD_WIDTHS = [600, 700, 800];
const STANDARD_HEIGHT = 2000;

const BRAVO_ORIGIN = "https://dveri.com";

function pickString(obj: unknown, ...keys: string[]): string {
  if (typeof obj !== "object" || obj === null) return "";
  const record = obj as Record<string, unknown>;
  for (const key of keys) {
    const v = record[key];
    if (typeof v === "string") return v.trim();
    if (typeof v === "number") return String(v);
  }
  return "";
}

function pickNumber(obj: unknown, ...keys: string[]): number | undefined {
  if (typeof obj !== "object" || obj === null) return undefined;
  const record = obj as Record<string, unknown>;
  for (const key of keys) {
    const v = record[key];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const n = parseFloat(v.replace(/[^\d.]/g, ""));
      if (Number.isFinite(n) && n > 0) return n;
    }
  }
  return undefined;
}

function pickBool(obj: unknown, ...keys: string[]): boolean | undefined {
  if (typeof obj !== "object" || obj === null) return undefined;
  const record = obj as Record<string, unknown>;
  for (const key of keys) {
    const v = record[key];
    if (typeof v === "boolean") return v;
    if (typeof v === "string") {
      const s = v.toLowerCase().trim();
      if (["да", "yes", "1", "true", "+", "y"].includes(s)) return true;
      if (["нет", "no", "0", "false", "-", "n"].includes(s)) return false;
    }
    if (typeof v === "number") return v > 0;
  }
  return undefined;
}

const STOCK_KEYWORDS = [
  "наличи",
  "склад",
  "остаток",
  "stock",
  "quantity",
  "available",
  "balance",
  "rest",
  "qty",
];

type PropertyMaps = {
  defs: Map<number, string>;
  values: Map<number, string>;
};

function buildPropertyMaps(json: BravoExport): PropertyMaps {
  const defs = new Map<number, string>();
  const values = new Map<number, string>();

  for (const key of [
    "properties",
    "property_definitions",
    "property_def",
    "attributes",
  ]) {
    const arr = pickArray(json, key);
    for (const def of arr) {
      if (typeof def !== "object" || def === null) continue;
      const id = pickNumber(def, "id");
      const title = pickString(def, "title", "name");
      if (id !== undefined && title) defs.set(id, title);

      // Вложенные значения: {id, title, values: [{id, value}]}
      const nestedVals = pickArray(
        def,
        "values",
        "property_values",
        "variants"
      );
      for (const val of nestedVals) {
        if (typeof val !== "object" || val === null) continue;
        const vid = pickNumber(val, "id");
        const vtext = pickString(val, "value", "title", "name");
        if (vid !== undefined && vtext) values.set(vid, vtext);
      }
    }
  }

  for (const key of [
    "property_values",
    "values",
    "propertyValues",
    "attributeValues",
    "attribute_values",
  ]) {
    const arr = pickArray(json, key);
    for (const val of arr) {
      if (typeof val !== "object" || val === null) continue;
      const id = pickNumber(val, "id");
      const text = pickString(val, "value", "title", "name");
      if (id !== undefined && text) values.set(id, text);
    }
  }

  return { defs, values };
}

/** Ищет наличие в массиве properties/attributes (характеристики товара) */
function detectStockFromProperties(
  raw: RawProduct,
  maps: PropertyMaps
): boolean | undefined {
  const props = pickArray(raw, "properties", "props", "attributes", "attrs");
  for (const prop of props) {
    if (typeof prop !== "object" || prop === null) continue;

    // Название свойства: из самого элемента или из словаря по id
    let name = pickString(prop, "name", "title", "title_short", "key", "code");
    if (!name) {
      const propId = pickNumber(prop, "id");
      if (propId !== undefined) name = maps.defs.get(propId) ?? "";
    }
    const nameLower = name.toLowerCase();
    if (!STOCK_KEYWORDS.some((kw) => nameLower.includes(kw))) continue;

    // Значение: из самого элемента или из словаря по value_id
    const numValue = pickNumber(prop, "value", "value_num", "val", "value_int");
    if (numValue !== undefined) return numValue > 0;

    let value = pickString(prop, "value", "value_text", "val");
    if (!value) {
      const valueId = pickNumber(prop, "value_id", "val_id");
      if (valueId !== undefined) value = maps.values.get(valueId) ?? "";
    }
    const valueLower = value.toLowerCase();
    if (
      valueLower.includes("в наличии") ||
      valueLower.includes("есть") ||
      valueLower === "да" ||
      valueLower === "true" ||
      valueLower === "1"
    )
      return true;
    if (
      valueLower.includes("под заказ") ||
      valueLower.includes("нет в наличии") ||
      valueLower === "false" ||
      valueLower === "0"
    )
      return false;
  }
  return undefined;
}

/** Ищет наличие в массиве options/variants (торговые предложения) */
function detectStockFromOptions(raw: RawProduct): boolean | undefined {
  const options = pickArray(raw, "options", "variants", "skus", "offers");
  let anyInStock = false;
  let found = false;
  for (const opt of options) {
    if (typeof opt !== "object" || opt === null) continue;
    const qty = pickNumber(
      opt,
      "quantity",
      "stock_quantity",
      "qty",
      "rest",
      "balance",
      "ostatok"
    );
    if (qty !== undefined) {
      found = true;
      if (qty > 0) anyInStock = true;
    }
    const stockFlag = pickBool(opt, "in_stock", "available", "is_in_stock");
    if (stockFlag !== undefined) {
      found = true;
      if (stockFlag) anyInStock = true;
    }
  }
  return found ? anyInStock : undefined;
}

/** Определяет наличие на складе по полям остатков (формат Битрикс/dveri.com) */
function detectStock(
  raw: RawProduct,
  maps: PropertyMaps
): boolean | undefined {
  // 1. Поля количества на верхнем уровне: если остаток > 0 — в наличии
  const qty = pickNumber(
    raw,
    "quantity",
    "catalog_quantity",
    "stock_quantity",
    "qty",
    "rest",
    "balance",
    "ostatok"
  );
  if (qty !== undefined) return qty > 0;

  // 2. Специфичные поля наличия склада
  const stockFlag = pickBool(
    raw,
    "in_stock",
    "catalog_in_stock",
    "is_in_stock",
    "catalog_available"
  );
  if (stockFlag !== undefined) return stockFlag;

  // 3. Массив properties (характеристики: «Наличие»: «В наличии»)
  const fromProps = detectStockFromProperties(raw, maps);
  if (fromProps !== undefined) return fromProps;

  // 4. Массив options/variants (торговые предложения с остатками)
  const fromOptions = detectStockFromOptions(raw);
  if (fromOptions !== undefined) return fromOptions;

  // 5. Поле label: order/soon → под заказ, остальное → в наличии
  // В выгрузке Браво нет поля складского остатка, но label указывает
  // статус: order = под заказ, soon = скоро в продаже. Остальные
  // (sale, new, action, hit или без метки) — активно продаются.
  const label = pickString(raw, "label").toLowerCase();
  if (label === "order" || label === "soon") return false;
  if (label) return true;

  return undefined;
}

function pickArray(obj: unknown, ...keys: string[]): unknown[] {
  if (typeof obj !== "object" || obj === null) return [];
  const record = obj as Record<string, unknown>;
  for (const key of keys) {
    const v = record[key];
    if (Array.isArray(v)) return v;
    if (typeof v === "string")
      return v
        .split(/[;,]/)
        .map((s) => s.trim())
        .filter(Boolean);
    if (v != null) return [v];
  }
  return [];
}

function normalizeImageUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http")) return url;
  if (url.startsWith("//")) return "https:" + url;
  if (url.startsWith("/")) return BRAVO_ORIGIN + url;
  return "";
}

function extractImages(product: RawProduct): string[] {
  const images: string[] = [];
  const arrays = pickArray(
    product,
    "images",
    "pictures",
    "gallery",
    "photos",
    "image_list",
    "images_list"
  );
  for (const item of arrays) {
    if (typeof item === "string") {
      const url = normalizeImageUrl(item);
      if (url && !images.includes(url)) images.push(url);
    } else if (typeof item === "object" && item !== null) {
      const url = normalizeImageUrl(
        pickString(
          item,
          "url",
          "src",
          "picture",
          "image",
          "path",
          "original",
          "big",
          "large",
          "medium"
        )
      );
      if (url && !images.includes(url)) images.push(url);
    }
  }
  const single = normalizeImageUrl(
    pickString(
      product,
      "image",
      "picture",
      "photo",
      "thumbnail",
      "preview",
      "main_image",
      "image_url"
    )
  );
  if (single && !images.includes(single)) images.unshift(single);
  return images;
}

const TRANSLIT_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo",
  ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
  ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

function transliterate(text: string): string {
  let result = "";
  for (const ch of text) {
    result += TRANSLIT_MAP[ch] ?? ch;
  }
  return result;
}

function slugify(text: string): string {
  return transliterate(text)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

function findProductsArray(json: BravoExport): RawProduct[] {
  const explicitKeys = [
    "products",
    "items",
    "goods",
    "catalog",
    "products_data",
  ];
  for (const key of explicitKeys) {
    const value = json[key];
    if (Array.isArray(value) && value.length > 0)
      return value as RawProduct[];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      const nested = (value as Record<string, unknown>).data;
      if (Array.isArray(nested) && nested.length > 0)
        return nested as RawProduct[];
      const nestedItems = (value as Record<string, unknown>).items;
      if (Array.isArray(nestedItems) && nestedItems.length > 0)
        return nestedItems as RawProduct[];
    }
  }

  // Автоопределение: ищем самый длинный массив объектов с title/name
  let best: RawProduct[] = [];
  for (const [, value] of Object.entries(json)) {
    if (Array.isArray(value) && value.length > best.length) {
      const first = value[0];
      if (typeof first === "object" && first !== null) {
        const hasName =
          "title" in first || "name" in first || "product_name" in first;
        const hasPrice = "price" in first || "cost" in first;
        if (hasName || hasPrice) best = value as RawProduct[];
      }
    }
  }
  return best;
}

function getCategoryChain(
  catId: number | undefined,
  categoryMap: Map<number, RawCategory>
): { material: string; collection: string; isInteriorDoor: boolean } {
  if (!catId)
    return { material: "", collection: "", isInteriorDoor: false };
  const cat = categoryMap.get(catId);
  if (!cat)
    return { material: "", collection: "", isInteriorDoor: false };

  const chain: RawCategory[] = [cat];
  let current = cat;
  while (current.parent_id !== null) {
    const parent = categoryMap.get(current.parent_id);
    if (!parent) break;
    chain.unshift(parent);
    current = parent;
  }

  const root = chain[0];
  const isInteriorDoor = root?.id === INTERIOR_DOORS_CATEGORY_ID;

  if (chain.length >= 3) {
    return {
      material: chain[1]?.title ?? "",
      collection: chain[2]?.title ?? cat.title,
      isInteriorDoor,
    };
  }
  if (chain.length === 2) {
    return {
      material: chain[1]?.title ?? "",
      collection: cat.title,
      isInteriorDoor,
    };
  }
  return {
    material: cat.title,
    collection: cat.title,
    isInteriorDoor,
  };
}

function parseOpening(raw: string): OpeningType[] {
  const types: OpeningType[] = ["Распашная"];
  const lower = raw.toLowerCase();
  if (lower.includes("раздвижн") || lower.includes("slide"))
    types.push("Раздвижная");
  if (lower.includes("складн") || lower.includes("fold"))
    types.push("Складная");
  if (lower.includes("маятн") || lower.includes("swing"))
    types.push("Маятниковая");
  return [...new Set(types)];
}

export function parseBravoExport(json: BravoExport): ParseResult {
  const errors: string[] = [];
  const categories = json.categories ?? [];
  const categoryMap = new Map<number, RawCategory>();
  for (const cat of categories) categoryMap.set(cat.id, cat);

  const colors = json.colors ?? [];
  const colorMap = new Map<number, { title: string; picture?: string }>();
  for (const color of colors) {
    colorMap.set(color.id, {
      title: color.title,
      picture: color.picture ? normalizeImageUrl(color.picture) : undefined,
    });
  }

  const rawProducts = findProductsArray(json);
  if (rawProducts.length === 0) {
    errors.push(
      "В файле не найден массив товаров (products / items / goods / data)"
    );
    return {
      products: [],
      collections: [],
      errors,
      stats: { total: 0, parsed: 0, skipped: 0, skipReasons: {} },
      debug: { firstDoorRaw: null, categoryDistribution: [] },
    };
  }

  // Строим словари свойств и значений из верхнего уровня JSON,
  // чтобы разрешать ссылки {id, value_id} в массиве properties товара
  const propertyMaps = buildPropertyMaps(json);

  const products: Product[] = [];
  let skipped = 0;
  const skipReasons: Record<string, number> = {};
  const usedSlugs = new Set<string>();
  const hasCategories = categories.length > 0;

  // Отладка: распределение по категориям и сырые данные первой двери
  const categoryDistribution = new Map<
    number,
    { title: string; count: number; isDoor: boolean }
  >();
  let firstDoorRaw: Record<string, unknown> | null = null;

  const recordSkip = (reason: string) => {
    skipped++;
    skipReasons[reason] = (skipReasons[reason] ?? 0) + 1;
  };

  for (const raw of rawProducts) {
    const catId = pickNumber(
      raw,
      "category_id",
      "cat_id",
      "category",
      "categoryId",
      "parent_id"
    );
    const chain = getCategoryChain(catId, categoryMap);

    // Отладка: распределение по категориям
    if (catId !== undefined) {
      const cat = categoryMap.get(catId);
      const title = cat?.title ?? `#${catId}`;
      if (!categoryDistribution.has(catId)) {
        categoryDistribution.set(catId, {
          title,
          count: 0,
          isDoor: chain.isInteriorDoor,
        });
      }
      categoryDistribution.get(catId)!.count++;
    }

    // Фильтр: оставляем только межкомнатные двери,
    // пропускаем комплектующие (доборы, наличники, ручки и т.д.)
    if (hasCategories && !chain.isInteriorDoor) {
      recordSkip("не межкомнатная дверь");
      continue;
    }

    const name = pickString(
      raw,
      "title",
      "name",
      "product_name",
      "model",
      "model_name"
    );
    if (!name) {
      recordSkip("без названия");
      continue;
    }

    // Запоминаем сырые данные первой двери для отладки
    if (!firstDoorRaw) {
      firstDoorRaw = raw as Record<string, unknown>;
    }

    // Цена необязательна: товары без цены получают price=0 ("Цена по запросу")
    const price =
      pickNumber(
        raw,
        "price",
        "cost",
        "price_value",
        "price_base",
        "base_price"
      ) ?? 0;

    const material =
      chain.material ||
      pickString(raw, "material", "material_title") ||
      "Эко Шпон";
    const collection =
      chain.collection ||
      pickString(raw, "collection", "collection_name", "series") ||
      name;

    // Цвета
    const colorIds = pickArray(raw, "colors", "color_ids", "color_id");
    const colorTitles: string[] = [];
    for (const id of colorIds) {
      const numId = typeof id === "number" ? id : parseInt(String(id), 10);
      if (Number.isFinite(numId)) {
        const color = colorMap.get(numId);
        if (color && !colorTitles.includes(color.title))
          colorTitles.push(color.title);
      } else if (typeof id === "string" && !colorTitles.includes(id)) {
        colorTitles.push(id);
      }
    }
    const colorStrings = pickArray(raw, "color_names", "color_titles");
    for (const c of colorStrings) {
      if (typeof c === "string" && !colorTitles.includes(c))
        colorTitles.push(c);
    }

    // Изображения
    let images = extractImages(raw);
    if (images.length === 0) images = ["/doors/bravo-vespera.jpg"];

    // Размеры
    const sizes: Size[] = [];
    const rawSizes = pickArray(raw, "sizes", "dimensions", "size_prices");
    for (const s of rawSizes) {
      if (typeof s === "object" && s !== null) {
        const w = pickNumber(s, "width", "w");
        const h = pickNumber(s, "height", "h");
        const p = pickNumber(s, "price", "price_value") ?? price;
        if (w && h) sizes.push({ width: w, height: h, price: p });
      }
    }
    if (sizes.length === 0) {
      for (const w of STANDARD_WIDTHS) {
        sizes.push({ width: w, height: STANDARD_HEIGHT, price });
      }
    }

    // Открывание
    const openingRaw = pickString(raw, "opening_type", "opening", "type");
    const opening = parseOpening(openingRaw);

    // Скидка
    const oldPrice = pickNumber(
      raw,
      "old_price",
      "old_price_value",
      "price_old",
      "oldprice"
    );
    const discountPercent = pickNumber(
      raw,
      "discount",
      "discount_percent",
      "discount_percent_value"
    );
    const computedDiscount =
      oldPrice && oldPrice > price
        ? Math.round((1 - price / oldPrice) * 100)
        : undefined;

    const inStock = detectStock(raw, propertyMaps) ?? false;

    const description = pickString(
      raw,
      "description",
      "text",
      "content",
      "short_description",
      "introtext"
    );

    const slugRaw = pickString(raw, "slug", "url", "alias", "code");
    let slug = slugRaw
      ? slugify(slugRaw.replace(/^\/?catalog\/?/, "").replace(/\/$/, ""))
      : slugify(`${collection}-${name}`);
    if (!slug.startsWith("bravo-")) slug = `bravo-${slug}`;
    // Ensure uniqueness
    if (usedSlugs.has(slug)) slug = `${slug}-${products.length}`;
    usedSlugs.add(slug);

    const rawId = pickNumber(raw, "id", "product_id", "id_product");
    const id = rawId ? `bravo-${rawId}` : slug;

    products.push({
      id,
      slug,
      name,
      factory: "bravo" as FactorySlug,
      collection,
      material,
      coating: material,
      colors: colorTitles.length > 0 ? colorTitles : ["Стандарт"],
      sizes,
      opening,
      price,
      oldPrice: oldPrice && oldPrice > price ? oldPrice : undefined,
      discountPercent: discountPercent ?? computedDiscount,
      description:
        description || `${material} дверь коллекции ${collection}.`,
      images,
      inStock,
      popular: false,
    });
  }

  // Коллекции из товаров
  const collectionMap = new Map<string, Collection>();
  for (const product of products) {
    const key = `${product.factory}-${product.collection}`;
    if (!collectionMap.has(key)) {
      collectionMap.set(key, {
        factory: product.factory,
        name: product.collection,
        image: product.images[0] ?? "/doors/bravo-vespera.jpg",
        description: product.material,
      });
    }
  }

  if (products.length === 0) {
    errors.push(
      hasCategories
        ? "Не найдено товаров в категории «Межкомнатные двери». Проверьте, что категория ID=3 существует в выгрузке."
        : "Не найдено товаров с названием в файле"
    );
  }

  // Отладка: раскрываем свойства первой двери через словари,
  // чтобы видеть разрешённые названия и значения (например «Наличие»: «В наличии»)
  const resolvedProperties: Array<{
    propertyId: number;
    propertyName: string;
    valueId: number | null;
    valueText: string;
  }> = [];
  if (firstDoorRaw) {
    const props = pickArray(firstDoorRaw, "properties", "props");
    for (const prop of props) {
      if (typeof prop !== "object" || prop === null) continue;
      const propId = pickNumber(prop, "id");
      const valueId = pickNumber(prop, "value_id", "val_id") ?? null;
      const propertyName = propId !== undefined
        ? pickString(prop, "name", "title") || propertyMaps.defs.get(propId) || `#${propId}`
        : pickString(prop, "name", "title");
      const valueText = pickString(prop, "value", "value_text", "val") ||
        (valueId !== null ? propertyMaps.values.get(valueId) ?? `#${valueId}` : "");
      resolvedProperties.push({
        propertyId: propId ?? -1,
        propertyName: propertyName || `#${propId}`,
        valueId,
        valueText,
      });
    }
  }

  // --- Комплексная отладка для поиска наличия ---

  // Все названия свойств/атрибутов из словарей определений
  const allPropertyNames: Array<{ id: number; name: string }> = [];
  for (const [id, name] of propertyMaps.defs) {
    allPropertyNames.push({ id, name });
  }

  // Распределение значений поля label (sale, new, hit, in_stock и т.д.)
  const labelCounts = new Map<string, number>();
  // Все уникальные поля дверей
  const doorFieldSet = new Set<string>();
  // Попадания складских ключевых слов в полях/значениях
  const stockHitsMap = new Map<
    string,
    { source: string; field: string; count: number; samples: Set<string> }
  >();

  for (const raw of rawProducts) {
    if (typeof raw !== "object" || raw === null) continue;

    // Собираем все поля
    for (const key of Object.keys(raw)) {
      doorFieldSet.add(key);
    }

    // label
    const labelVal = pickString(raw, "label", "label_id", "badge", "mark");
    if (labelVal) {
      labelCounts.set(labelVal, (labelCounts.get(labelVal) ?? 0) + 1);
    }

    // Сканируем все строковые поля верхнего уровня на складские ключевые слова
    for (const [key, val] of Object.entries(raw)) {
      if (typeof val === "string") {
        const valLower = val.toLowerCase();
        if (STOCK_KEYWORDS.some((kw) => valLower.includes(kw) || key.toLowerCase().includes(kw))) {
          const hitKey = `top:${key}`;
          const existing = stockHitsMap.get(hitKey);
          if (existing) {
            existing.count++;
            if (existing.samples.size < 5) existing.samples.add(val.slice(0, 60));
          } else {
            stockHitsMap.set(hitKey, {
              source: "product field",
              field: key,
              count: 1,
              samples: new Set([val.slice(0, 60)]),
            });
          }
        }
      }
    }

    // Сканируем properties/attributes: имя + значение
    for (const arrKey of ["properties", "props", "attributes", "attrs"]) {
      const props = pickArray(raw, arrKey);
      for (const prop of props) {
        if (typeof prop !== "object" || prop === null) continue;
        const propId = pickNumber(prop, "id");
        let name = pickString(prop, "name", "title", "key", "code");
        if (!name && propId !== undefined)
          name = propertyMaps.defs.get(propId) ?? "";
        const valueId = pickNumber(prop, "value_id", "val_id");
        let value = pickString(prop, "value", "value_text", "val");
        if (!value && valueId !== undefined)
          value = propertyMaps.values.get(valueId) ?? "";

        const combined = `${name}: ${value}`.toLowerCase();
        if (
          STOCK_KEYWORDS.some((kw) => combined.includes(kw)) ||
          (name && STOCK_KEYWORDS.some((kw) => name.toLowerCase().includes(kw)))
        ) {
          const hitKey = `${arrKey}:${propId ?? name}`;
          const existing = stockHitsMap.get(hitKey);
          if (existing) {
            existing.count++;
            if (existing.samples.size < 5)
              existing.samples.add(`${name}=${value}`.slice(0, 80));
          } else {
            stockHitsMap.set(hitKey, {
              source: `${arrKey} array`,
              field: name || `#${propId}`,
              count: 1,
              samples: new Set([`${name}=${value}`.slice(0, 80)]),
            });
          }
        }
      }
    }
  }

  const labelDistribution = Array.from(labelCounts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const allDoorFields = Array.from(doorFieldSet).sort();

  const stockKeywordHits = Array.from(stockHitsMap.values())
    .map((h) => ({
      source: h.source,
      field: h.field,
      count: h.count,
      sampleValues: Array.from(h.samples),
    }))
    .sort((a, b) => b.count - a.count);

  // Структура верхнеуровневых массивов JSON
  const topLevelArrayShapes: Array<{
    key: string;
    length: number;
    firstItemFields?: string[];
  }> = [];
  for (const [key, value] of Object.entries(json)) {
    if (Array.isArray(value) && value.length > 0) {
      const first = value[0];
      const firstItemFields =
        typeof first === "object" && first !== null
          ? Object.keys(first).slice(0, 8)
          : undefined;
      topLevelArrayShapes.push({ key, length: value.length, firstItemFields });
    }
  }

  return {
    products,
    collections: Array.from(collectionMap.values()),
    errors,
    stats: {
      total: rawProducts.length,
      parsed: products.length,
      skipped,
      skipReasons,
    },
    debug: {
      firstDoorRaw,
      categoryDistribution: Array.from(categoryDistribution.entries())
        .map(([categoryId, v]) => ({ categoryId, ...v }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
      resolvedProperties,
      topLevelKeys: Object.keys(json),
      propertyMapSizes: {
        defs: propertyMaps.defs.size,
        values: propertyMaps.values.size,
      },
      allPropertyNames,
      labelDistribution,
      allDoorFields,
      topLevelArrayShapes,
      stockKeywordHits,
    },
  };
}
