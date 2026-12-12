import { promises as fs } from "fs";
import path from "path";
import type { Collection, Product } from "./types";
import { parseBravoExport, type BravoExport } from "./bravo-parser";

/**
 * Двууровневое хранилище импортированных данных.
 *
 * 1. TEMP_DIR (public/data/) — сервер пишет сюда через fs.writeFile
 *    во время импорта. Файлы доступны и серверу, и агенту, но стираются
 *    при перезапуске окружения.
 *
 * 2. COMMITTED_DIR (src/data/) — агент «закрепляет» данные сюда через
 *    инструмент write после успешного импорта. Файлы в src/ переживают
 *    перезапуск, потому что платформа коммитит изменения исходного кода.
 *
 * 3. Резерв: если готовые файлы пусты, но в src/data/ есть bravo-raw.json
 *    (оригинальная выгрузка), данные разбираются на лету.
 *
 * Загрузка: сначала закреплённые данные (src/data/), затем свежий
 * импорт (public/data/), чтобы новые двери были видны сразу.
 */
const TEMP_DIR = path.join(process.cwd(), "public", "data");
const COMMITTED_DIR = path.join(process.cwd(), "src", "data");

const PRODUCTS_FILE = "bravo-products.json";
const COLLECTIONS_FILE = "bravo-collections.json";
const RAW_FILE = "bravo-raw.json";

async function ensureDir(dir: string) {
  try {
    await fs.mkdir(dir, { recursive: true });
  } catch {
    // каталог мог быть создан параллельно — это нормально
  }
}

async function readJsonSafe(
  filePath: string
): Promise<string | null> {
  try {
    return await fs.readFile(filePath, "utf-8");
  } catch {
    return null;
  }
}

export async function loadImported(): Promise<{
  products: Product[];
  collections: Collection[];
}> {
  // 1. Закреплённые данные (переживают перезапуск)
  const committedProducts = await readJsonSafe(
    path.join(COMMITTED_DIR, PRODUCTS_FILE)
  );
  const committedCollections = await readJsonSafe(
    path.join(COMMITTED_DIR, COLLECTIONS_FILE)
  );

  // 2. Свежий импорт (доступен только до перезапуска)
  const tempProducts = await readJsonSafe(path.join(TEMP_DIR, PRODUCTS_FILE));
  const tempCollections = await readJsonSafe(
    path.join(TEMP_DIR, COLLECTIONS_FILE)
  );

  const products: Product[] = [];
  const collections: Collection[] = [];
  const seenIds = new Set<string>();

  // Сначала закреплённые, потом свежие (без дублей по ID)
  for (const raw of [committedProducts, tempProducts]) {
    if (!raw) continue;
    try {
      const arr = JSON.parse(raw) as Product[];
      for (const p of arr) {
        if (!seenIds.has(p.id)) {
          seenIds.add(p.id);
          products.push(p);
        }
      }
    } catch {
      // битый файл — пропускаем
    }
  }

  const seenKeys = new Set<string>();
  for (const raw of [committedCollections, tempCollections]) {
    if (!raw) continue;
    try {
      const arr = JSON.parse(raw) as Collection[];
      for (const c of arr) {
        const key = `${c.factory}-${c.name}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          collections.push(c);
        }
      }
    } catch {
      // битый файл — пропускаем
    }
  }

  // 3. Резерв: если готовых товаров нет, но есть bravo-raw.json —
  //    разбираем оригинальную выгрузку на лету.
  if (products.length === 0) {
    const rawJsonText = await loadRawJson();
    if (rawJsonText) {
      try {
        const body = JSON.parse(rawJsonText) as BravoExport;
        const result = parseBravoExport(body);
        for (const p of result.products) {
          if (!seenIds.has(p.id)) {
            seenIds.add(p.id);
            products.push(p);
          }
        }
        for (const c of result.collections) {
          const key = `${c.factory}-${c.name}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            collections.push(c);
          }
        }
      } catch {
        // битый raw-файл — пропускаем
      }
    }
  }

  return { products, collections };
}

export async function saveImported(
  products: Product[],
  collections: Collection[]
): Promise<void> {
  // Пишем в постоянное хранилище (src/data/) — переживает перезапуск.
  // Дополнительно пишем во временную папку (public/data/) для
  // немедленного доступа во время текущей сессии сервера.
  await Promise.all([ensureDir(COMMITTED_DIR), ensureDir(TEMP_DIR)]);

  const productsJson = JSON.stringify(products, null, 2);
  const collectionsJson = JSON.stringify(collections, null, 2);

  await Promise.all([
    fs.writeFile(
      path.join(COMMITTED_DIR, PRODUCTS_FILE),
      productsJson,
      "utf-8"
    ),
    fs.writeFile(
      path.join(COMMITTED_DIR, COLLECTIONS_FILE),
      collectionsJson,
      "utf-8"
    ),
    fs.writeFile(path.join(TEMP_DIR, PRODUCTS_FILE), productsJson, "utf-8"),
    fs.writeFile(
      path.join(TEMP_DIR, COLLECTIONS_FILE),
      collectionsJson,
      "utf-8"
    ),
  ]);
}

export async function saveRawJson(rawText: string): Promise<void> {
  // Пишем в постоянное хранилище, чтобы оригинальная выгрузка
  // пережила перезапуск окружения.
  await Promise.all([ensureDir(COMMITTED_DIR), ensureDir(TEMP_DIR)]);
  await Promise.all([
    fs.writeFile(path.join(COMMITTED_DIR, RAW_FILE), rawText, "utf-8"),
    fs.writeFile(path.join(TEMP_DIR, RAW_FILE), rawText, "utf-8"),
  ]);
}

export async function loadRawJson(): Promise<string | null> {
  // Сначала закреплённый, потом временный
  const committed = await readJsonSafe(path.join(COMMITTED_DIR, RAW_FILE));
  if (committed) return committed;
  return readJsonSafe(path.join(TEMP_DIR, RAW_FILE));
}

export async function clearImported(): Promise<void> {
  await Promise.all([ensureDir(COMMITTED_DIR), ensureDir(TEMP_DIR)]);
  await Promise.all([
    fs.writeFile(
      path.join(COMMITTED_DIR, PRODUCTS_FILE),
      "[]",
      "utf-8"
    ),
    fs.writeFile(
      path.join(COMMITTED_DIR, COLLECTIONS_FILE),
      "[]",
      "utf-8"
    ),
    fs.writeFile(
      path.join(TEMP_DIR, PRODUCTS_FILE),
      "[]",
      "utf-8"
    ),
    fs.writeFile(
      path.join(TEMP_DIR, COLLECTIONS_FILE),
      "[]",
      "utf-8"
    ),
  ]);
}

/**
 * Возвращает пути к временным файлам импорта.
 * Используется агентом для «закрепления» данных в src/data/.
 */
export function getTempFilePaths() {
  return {
    dir: TEMP_DIR,
    products: path.join(TEMP_DIR, PRODUCTS_FILE),
    collections: path.join(TEMP_DIR, COLLECTIONS_FILE),
    raw: path.join(TEMP_DIR, RAW_FILE),
    committedDir: COMMITTED_DIR,
  };
}
