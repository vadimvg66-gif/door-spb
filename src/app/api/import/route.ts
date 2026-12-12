import { NextResponse } from "next/server";
import { parseBravoExport, type BravoExport } from "@/lib/doors/bravo-parser";
import { saveImported, loadImported, saveRawJson } from "@/lib/doors/store";

/** Очистка сырого текста выгрузки от BOM, PHP-предупреждений и мусора */
function cleanJsonText(raw: string): string {
  let text = raw;

  // Убираем BOM (UTF-8, UTF-16 LE/BE)
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);

  // Находим первый '{' — пропускаем возможные PHP-предупреждения,
  // notice, пробелы и HTML перед началом JSON
  const firstBrace = text.indexOf("{");
  if (firstBrace > 0) text = text.slice(firstBrace);

  // Обрезаем хвост после последней '}'
  const lastBrace = text.lastIndexOf("}");
  if (lastBrace > 0 && lastBrace < text.length - 1) {
    text = text.slice(0, lastBrace + 1);
  }

  return text;
}

/** Проверяем, похож ли файл на PHP-исходник, а не на JSON */
function looksLikePhpSource(raw: string): boolean {
  const head = raw.slice(0, 200).trim();
  return head.startsWith("<?php") || head.startsWith("<?") || head.startsWith("<?=");
}

/** Пытаемся найти настоящий JSON-объект в файле */
function extractJsonObject(raw: string): string | null {
  const markers = ['{"categories"', '{"products"', '{"items"', '{"goods"'];
  for (const marker of markers) {
    const idx = raw.indexOf(marker);
    if (idx >= 0) {
      let chunk = raw.slice(idx);
      const lastBrace = chunk.lastIndexOf("}");
      if (lastBrace > 0) chunk = chunk.slice(0, lastBrace + 1);
      return chunk;
    }
  }
  return null;
}

type ParseOutcome =
  | { ok: true; body: BravoExport }
  | { ok: false; error: string };

/** Разбор сырого текста в объект выгрузки Браво */
function parseRawText(rawText: string): ParseOutcome {
  if (rawText.length > 50_000_000) {
    return {
      ok: false,
      error: `Файл слишком большой (${Math.round(rawText.length / 1_000_000)} МБ). Максимум — 50 МБ.`,
    };
  }

  if (looksLikePhpSource(rawText)) {
    return {
      ok: false,
      error:
        "Это PHP-исходник, а не JSON. Если загружаете файл — откройте json.php в браузере и сохраните результат как .json. " +
        "Если есть ссылка — используйте поле «Загрузить по ссылке».",
    };
  }

  const cleaned = cleanJsonText(rawText);

  try {
    return { ok: true, body: JSON.parse(cleaned) as BravoExport };
  } catch (firstError) {
    const extracted = extractJsonObject(rawText);
    if (extracted && extracted !== cleaned) {
      try {
        return { ok: true, body: JSON.parse(extracted) as BravoExport };
      } catch {
        // fall through to error
      }
    }
    const msg = firstError instanceof Error ? firstError.message : "";
    return {
      ok: false,
      error:
        "Не удалось разобрать JSON. " +
        (msg ? `Ошибка: ${msg.slice(0, 150)}. ` : "") +
        `Начало файла: «${rawText.slice(0, 120).replace(/\n/g, " ")}».`,
    };
  }
}

/** Сохранение разобранных товаров, возвращает JSON-ответ */
async function processAndSave(body: BravoExport, rawText: string) {
  try {
    const result = parseBravoExport(body);

    if (result.products.length === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            result.errors[0] ??
            "Не найдено товаров межкомнатных дверей в файле",
        },
        { status: 400 }
      );
    }

    const existing = await loadImported();
    const nonBravoProducts = existing.products.filter(
      (p) => p.factory !== "bravo"
    );
    const nonBravoCollections = existing.collections.filter(
      (c) => c.factory !== "bravo"
    );

    await saveImported(
      [...result.products, ...nonBravoProducts],
      [...result.collections, ...nonBravoCollections]
    );

    // Сохраняем оригинальный JSON выгрузки для отладки и будущего
    // использования (корзина, комплектующие)
    await saveRawJson(rawText);

    // Отладка: показываем поля первой двери (включая содержимое
    // properties и options), чтобы найти правильные поля наличия
    const firstDoorRaw = result.debug.firstDoorRaw;
    const allFields: Record<string, unknown> = {};
    const nestedDetails: Record<string, unknown> = {};

    if (firstDoorRaw) {
      for (const [key, value] of Object.entries(firstDoorRaw)) {
        if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
          allFields[key] = value;
        } else if (Array.isArray(value)) {
          allFields[key] = `[Array: ${value.length}]`;
          // Раскрываем содержимое массивов properties и options
          if (key === "properties" || key === "options" || key === "variants") {
            const items = value.slice(0, 5).map((item, i) => {
              if (typeof item === "object" && item !== null) {
                const record = item as Record<string, unknown>;
                return Object.fromEntries(
                  Object.entries(record)
                    .filter(([, v]) => typeof v !== "object" || v === null)
                    .slice(0, 6)
                );
              }
              return { _index: i, value: String(item).slice(0, 80) };
            });
            nestedDetails[key] = items;
          }
        } else if (value !== null && typeof value === "object") {
          allFields[key] = `[Object: ${Object.keys(value).length}]`;
        } else {
          allFields[key] = String(value);
        }
      }
    }
    const inStockCount = result.products.filter((p) => p.inStock).length;

    return NextResponse.json({
      ok: true,
      stats: result.stats,
      errors: result.errors,
      debug: {
        inStockCount,
        notInStockCount: result.products.length - inStockCount,
        skipReasons: result.stats.skipReasons,
        allFields,
        nestedDetails,
        categoryDistribution: result.debug.categoryDistribution,
        resolvedProperties: result.debug.resolvedProperties,
        topLevelKeys: result.debug.topLevelKeys,
        propertyMapSizes: result.debug.propertyMapSizes,
        allPropertyNames: result.debug.allPropertyNames,
        labelDistribution: result.debug.labelDistribution,
        allDoorFields: result.debug.allDoorFields,
        topLevelArrayShapes: result.debug.topLevelArrayShapes,
        stockKeywordHits: result.debug.stockKeywordHits,
      },
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json(
      {
        ok: false,
        error: "Файл разобран, но не удалось обработать товары. " + msg.slice(0, 200),
      },
      { status: 400 }
    );
  }
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  // Режим загрузки по URL: {"url": "https://dveri.com/json.php"}
  if (contentType.includes("application/json")) {
    let url: string;
    try {
      const json = await request.json();
      url = typeof json === "object" && json !== null && "url" in json
        ? String((json as Record<string, unknown>).url).trim()
        : "";
    } catch {
      return NextResponse.json(
        { ok: false, error: "Некорректный запрос." },
        { status: 400 }
      );
    }

    if (!url) {
      return NextResponse.json(
        { ok: false, error: "Укажите адрес выгрузки json.php." },
        { status: 400 }
      );
    }

    // Проверяем, что адрес безопасный
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      return NextResponse.json(
        { ok: false, error: "Некорректный адрес. Укажите полный URL, например https://dveri.com/json.php" },
        { status: 400 }
      );
    }

    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return NextResponse.json(
        { ok: false, error: "Адрес должен начинаться с http:// или https://" },
        { status: 400 }
      );
    }

    // Скачиваем JSON с сайта фабрики
    let rawText: string;
    try {
      const res = await fetch(parsedUrl.toString(), {
        headers: {
          "Accept": "application/json, text/plain, */*",
          "User-Agent": "Portiera-Door-Store/1.0",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(30_000),
      });

      if (!res.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `Сайт вернул ошибку ${res.status}. Проверьте, что адрес правильный и доступен.`,
          },
          { status: 502 }
        );
      }

      rawText = await res.text();
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error: "Не удалось скачать данные по ссылке. Сайт может быть недоступен или блокирует запросы. Попробуйте сохранить json.php как файл и загрузить его.",
        },
        { status: 502 }
      );
    }

    const outcome = parseRawText(rawText);
    if (!outcome.ok) {
      return NextResponse.json({ ok: false, error: outcome.error }, { status: 400 });
    }
    return processAndSave(outcome.body, rawText);
  }

  // Режим загрузки файла: сырой текст в теле запроса
  let rawText: string;
  try {
    rawText = await request.text();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Не удалось прочитать файл. Возможно, он слишком большой." },
      { status: 400 }
    );
  }

  const outcome = parseRawText(rawText);
  if (!outcome.ok) {
    return NextResponse.json({ ok: false, error: outcome.error }, { status: 400 });
  }
  return processAndSave(outcome.body, rawText);
}

export async function DELETE() {
  await saveImported([], []);
  return NextResponse.json({ ok: true });
}
