import { NextResponse } from "next/server";
import sharp from "sharp";
import { promises as fs } from "fs";
import path from "path";
import { saveImported, loadImported } from "@/lib/doors/store";
import type { Collection, Product } from "@/lib/doors/types";

const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".tif", ".tiff", ".png", ".webp"];
const OUTPUT_DIR = path.join(process.cwd(), "public", "doors", "aelita");
const PENDING_FILE = path.join(
  process.cwd(),
  "public",
  "data",
  "aelita-pending.json"
);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9а-я]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

type AccumulatedImage = {
  imageUrl: string;
  collectionName: string;
  productName: string;
};

/** Чтение накопленных изображений с диска (переживает перезапуск сервера) */
async function readPending(): Promise<AccumulatedImage[]> {
  try {
    const raw = await fs.readFile(PENDING_FILE, "utf-8");
    return JSON.parse(raw) as AccumulatedImage[];
  } catch {
    return [];
  }
}

/** Запись накопленных изображений на диск */
async function writePending(images: AccumulatedImage[]): Promise<void> {
  const dir = path.dirname(PENDING_FILE);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(PENDING_FILE, JSON.stringify(images, null, 2), "utf-8");
}

export async function POST(request: Request) {
  try {
    let rawBuffer: Buffer;
    let originalName = "";
    let collectionName = "Аэлита";

    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart") || contentType.includes("form")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!file || !(file instanceof File)) {
        return NextResponse.json(
          { ok: false, error: "Файл не найден." },
          { status: 400 }
        );
      }
      originalName = file.name;
      // Коллекция из FormData (передаётся клиентом из имени папки)
      const collField = formData.get("collection");
      if (typeof collField === "string" && collField.trim()) {
        collectionName = collField.trim();
      }
      const arrayBuffer = await file.arrayBuffer();
      rawBuffer = Buffer.from(arrayBuffer);
    } else {
      // Сырые байты
      const raw = await request.arrayBuffer();
      rawBuffer = Buffer.from(raw);
      // Имя из заголовка
      originalName =
        request.headers.get("x-filename") ?? `image-${Date.now()}.jpg`;
    }

    if (rawBuffer.length === 0) {
      return NextResponse.json(
        { ok: false, error: "Файл пуст." },
        { status: 400 }
      );
    }

    const ext = path.extname(originalName).toLowerCase();
    if (!IMAGE_EXTENSIONS.includes(ext)) {
      return NextResponse.json(
        { ok: false, error: `Неподдерживаемый формат: ${ext}. Принимаются JPEG, TIFF, PNG.` },
        { status: 400 }
      );
    }

    // Имя файла
    const filename = path.basename(originalName, ext);

    await fs.mkdir(OUTPUT_DIR, { recursive: true });

    // Конвертируем в JPEG
    const slug = slugify(filename);
    const outFilename = `${slug}.jpg`;

    const jpeg = await sharp(rawBuffer)
      .rotate()
      .resize(1200, 1800, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();

    const outPath = path.join(OUTPUT_DIR, outFilename);
    await fs.writeFile(outPath, jpeg);

    const imageUrl = `/doors/aelita/${outFilename}`;

    // Сохраняем метаданные на диск — переживают перезапуск сервера
    const pending = await readPending();
    pending.push({
      imageUrl,
      collectionName,
      productName: filename.replace(/[_-]+/g, " ").trim(),
    });
    await writePending(pending);

    return NextResponse.json({
      ok: true,
      received: 1,
      pending: pending.length,
      imageUrl,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        error: `Не удалось обработать изображение: ${msg.slice(0, 150)}`,
      },
      { status: 500 }
    );
  }
}

/** Финализация: создаёт товары из накопленных изображений */
export async function PUT() {
  try {
    const pendingImages = await readPending();

    if (pendingImages.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error: "Нет загруженных изображений. Загрузите папку с коллекциями заново.",
        },
        { status: 400 }
      );
    }

    // Группируем по коллекция + название
    const productsMap = new Map<
      string,
      { collectionName: string; productName: string; images: string[] }
    >();

    for (const img of pendingImages) {
      const key = `${img.collectionName}-${img.productName}`;
      if (!productsMap.has(key)) {
        productsMap.set(key, {
          collectionName: img.collectionName,
          productName: img.productName,
          images: [img.imageUrl],
        });
      } else {
        productsMap.get(key)!.images.push(img.imageUrl);
      }
    }

    // Создаём товары
    const products: Product[] = [];
    const collectionsMap = new Map<string, Collection>();
    let productIndex = 0;

    for (const [, { collectionName, productName, images }] of productsMap) {
      const slug = `aelita-${slugify(productName || `door-${productIndex}`)}`;
      const id = `aelita-${productIndex}`;
      productIndex++;

      products.push({
        id,
        slug,
        name: productName || `Дверь ${productIndex}`,
        factory: "aelita",
        collection: collectionName,
        material: "Экошпон",
        coating: "Экошпон",
        colors: ["Стандарт"],
        sizes: [
          { width: 600, height: 2000, price: 0 },
          { width: 700, height: 2000, price: 0 },
          { width: 800, height: 2000, price: 0 },
          { width: 900, height: 2100, price: 0 },
        ],
        opening: ["Распашная"],
        price: 0,
        description: "Дверь фабрики «Аэлита». Изготовление под заказ.",
        images,
        inStock: false,
        popular: false,
      });

      const collKey = `aelita-${collectionName}`;
      if (!collectionsMap.has(collKey)) {
        collectionsMap.set(collKey, {
          factory: "aelita",
          name: collectionName,
          image: images[0],
          description: "Коллекция дверей «Аэлита»",
        });
      }
    }

    // Сохраняем: товары Аэлиты заменяем, Браво оставляем
    const existing = await loadImported();
    const existingBravoProducts = existing.products.filter(
      (p) => p.factory === "bravo"
    );
    const existingBravoCollections = existing.collections.filter(
      (c) => c.factory === "bravo"
    );

    await saveImported(
      [...existingBravoProducts, ...products],
      [...existingBravoCollections, ...Array.from(collectionsMap.values())]
    );

    const total = pendingImages.length;
    await writePending([]);

    return NextResponse.json({
      ok: true,
      stats: {
        total,
        parsed: products.length,
        skipped: 0,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      {
        ok: false,
        error: `Ошибка при создании товаров: ${msg.slice(0, 150)}`,
      },
      { status: 500 }
    );
  }
}

/** Сброс накопленных изображений */
export async function DELETE() {
  await writePending([]);
  return NextResponse.json({ ok: true });
}
