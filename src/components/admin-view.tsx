"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import * as XLSX from "xlsx";
import {
  Archive,
  CheckCircle2,
  Download,
  FileJson,
  FileSpreadsheet,
  Loader2,
  PlusCircle,
  Search,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPrice, getFactory } from "@/lib/doors/data";
import type { Product } from "@/lib/doors/types";

type ImportedRow = Partial<Product> & { _row: number; _errors: string[] };

const STOCK_FIELD_HIGHLIGHT = [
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

const TEMPLATE_COLUMNS = [
  "Название",
  "Фабрика",
  "Коллекция",
  "Материал",
  "Покрытие",
  "Цвета",
  "Открывание",
  "Ширина",
  "Высота",
  "Цена",
  "Старая цена",
  "Скидка %",
  "Описание",
  "Изображение",
  "Наличие",
  "Популярная",
];

const TEMPLATE_ROWS = [
  [
    "Веспера",
    "bravo",
    "Vespera",
    "Эмаль",
    "Эмаль матовая",
    "Белый жемчуг; Сливки; Серый туман",
    "Распашная; Маятниковая",
    600,
    2000,
    24500,
    29400,
    17,
    "Гладкая эмаль с фрезеровкой",
    "/doors/bravo-vespera.jpg",
    "да",
    "да",
  ],
  [
    "Сицилия",
    "aelita",
    "Сицилия",
    "Эмаль",
    "Эмаль матовая",
    "Капучино; Греж; Белый",
    "Распашная; Раздвижная",
    600,
    2000,
    27900,
    "",
    12,
    "Дверь-невидимка со скрытым коробом",
    "/doors/aelita-sicilia.jpg",
    "да",
    "да",
  ],
];

function parseCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function parseList(value: string, separator = /[;,]/): string[] {
  return value
    .split(separator)
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseYesNo(value: string): boolean {
  const v = value.toLowerCase();
  return v === "да" || v === "yes" || v === "1" || v === "true" || v === "+";
}

function rowToProduct(
  row: Record<string, unknown>,
  rowIndex: number
): ImportedRow {
  const result: ImportedRow = { _row: rowIndex, _errors: [] };
  const width = parseCell(row["Ширина"] ?? row["ширина"] ?? row["width"]);
  const height = parseCell(row["Высота"] ?? row["высота"] ?? row["height"]);
  const priceStr = parseCell(row["Цена"] ?? row["цена"] ?? row["price"]);

  const name = parseCell(row["Название"] ?? row["название"] ?? row["name"]);
  if (!name) result._errors.push("нет названия");

  result.name = name;
  result.factory = (parseCell(
    row["Фабрика"] ?? row["фабрика"] ?? row["factory"]
  ).toLowerCase() as Product["factory"]) || undefined;
  result.collection = parseCell(
    row["Коллекция"] ?? row["коллекция"] ?? row["collection"]
  );
  result.material = parseCell(
    row["Материал"] ?? row["материал"] ?? row["material"]
  );
  result.coating = parseCell(
    row["Покрытие"] ?? row["покрытие"] ?? row["coating"]
  );
  result.colors = parseList(
    parseCell(row["Цвета"] ?? row["цвета"] ?? row["colors"])
  );
  result.opening = parseList(
    parseCell(row["Открывание"] ?? row["открывание"] ?? row["opening"])
  ) as Product["opening"];
  result.price = priceStr ? Number(priceStr) : undefined;
  result.oldPrice = parseCell(row["Старая цена"] ?? row["старая"] ?? row["oldprice"])
    ? Number(parseCell(row["Старая цена"] ?? row["старая"] ?? row["oldprice"]))
    : undefined;
  result.discountPercent = parseCell(
    row["Скидка %"] ?? row["скидка"] ?? row["discount"]
  )
    ? Number(parseCell(row["Скидка %"] ?? row["скидка"] ?? row["discount"]))
    : undefined;
  result.description = parseCell(
    row["Описание"] ?? row["описание"] ?? row["description"]
  );
  const image = parseCell(
    row["Изображение"] ?? row["изображение"] ?? row["image"]
  );
  result.images = image ? [image] : [];
  result.inStock = parseYesNo(
    parseCell(row["Наличие"] ?? row["наличие"] ?? row["stock"])
  );
  result.popular = parseYesNo(
    parseCell(row["Популярная"] ?? row["популярная"] ?? row["popular"])
  );

  if (width && height) {
    result.sizes = [
      {
        width: Number(width),
        height: Number(height),
        price: result.price ?? 0,
      },
    ];
  }

  return result;
}

type JsonImportPreview = {
  total: number;
  parsed: number;
  skipped: number;
  errors: string[];
  inStockCount?: number;
  notInStockCount?: number;
  allFields?: Record<string, unknown>;
  nestedDetails?: Record<string, unknown>;
  categoryDistribution?: Array<{
    categoryId: number;
    title: string;
    count: number;
    isDoor: boolean;
  }>;
  skipReasons?: Record<string, number>;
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

export function AdminView({ products }: { products: Product[] }) {
  const [search, setSearch] = useState("");
  const [imported, setImported] = useState<ImportedRow[]>([]);

  // --- Импорт «Браво» (JSON) — независимое состояние ---
  const [bravoStatus, setBravoStatus] = useState<
    "idle" | "parsing" | "error" | "saving" | "done"
  >("idle");
  const [bravoError, setBravoError] = useState<string | null>(null);
  const [bravoPreview, setBravoPreview] = useState<JsonImportPreview | null>(
    null
  );

  // --- Импорт «Аэлиты» (папки с изображениями) — независимое состояние ---
  const [aelitaStatus, setAelitaStatus] = useState<
    "idle" | "parsing" | "error" | "done"
  >("idle");
  const [aelitaError, setAelitaError] = useState<string | null>(null);
  const [aelitaProgress, setAelitaProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  // --- Импорт из Excel — независимое состояние ---
  const [excelStatus, setExcelStatus] = useState<
    "idle" | "parsing" | "parsed" | "error"
  >("idle");
  const [excelError, setExcelError] = useState<string | null>(null);

  // --- Общее уведомление (результат последнего действия) ---
  const [notice, setNotice] = useState<string | null>(null);
  const [jsonUrl, setJsonUrl] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const zipInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q) ||
        p.factory.includes(q)
    );
  }, [search, products]);

  const handleDownloadTemplate = () => {
    const ws = XLSX.utils.aoa_to_sheet([TEMPLATE_COLUMNS, ...TEMPLATE_ROWS]);
    ws["!cols"] = TEMPLATE_COLUMNS.map(() => ({ wch: 18 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Товары");
    XLSX.writeFile(wb, "шаблон_дверей.xlsx");
  };

  // ===== Excel =====
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setExcelStatus("parsing");
    setExcelError(null);
    setImported([]);

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      if (!ws) {
        setExcelError("Лист не найден в файле");
        setExcelStatus("error");
        return;
      }

      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
        defval: "",
      });

      if (json.length === 0) {
        setExcelError("Файл пуст или не содержит строк с данными");
        setExcelStatus("error");
        return;
      }

      const rows = json.map((row, i) => rowToProduct(row, i + 2));
      setImported(rows);
      setExcelStatus("parsed");
    } catch {
      setExcelError(
        "Не удалось прочитать файл. Убедитесь, что это .xlsx или .xls"
      );
      setExcelStatus("error");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ===== Браво JSON (файл) =====
  const handleJsonChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setBravoStatus("parsing");
    setBravoError(null);
    setBravoPreview(null);
    setNotice(null);

    try {
      const text = await file.text();

      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "text/plain; charset=utf-8" },
        body: text,
      });

      const result = await res.json();

      if (!res.ok || !result.ok) {
        setBravoError(
          result.error ??
            "Не удалось разобрать JSON. Проверьте формат файла выгрузки."
        );
        setBravoStatus("error");
        return;
      }

      setBravoPreview({
        total: result.stats.total,
        parsed: result.stats.parsed,
        skipped: result.stats.skipped,
        errors: result.errors ?? [],
        inStockCount: result.debug?.inStockCount,
        notInStockCount: result.debug?.notInStockCount,
        allFields: result.debug?.allFields,
        nestedDetails: result.debug?.nestedDetails,
        categoryDistribution: result.debug?.categoryDistribution,
        skipReasons: result.debug?.skipReasons,
        resolvedProperties: result.debug?.resolvedProperties,
        topLevelKeys: result.debug?.topLevelKeys,
        propertyMapSizes: result.debug?.propertyMapSizes,
        allPropertyNames: result.debug?.allPropertyNames,
        labelDistribution: result.debug?.labelDistribution,
        allDoorFields: result.debug?.allDoorFields,
        topLevelArrayShapes: result.debug?.topLevelArrayShapes,
        stockKeywordHits: result.debug?.stockKeywordHits,
      });
      setBravoStatus("done");
      const inStock = result.debug?.inStockCount ?? 0;
      const notStock = result.debug?.notInStockCount ?? 0;
      setNotice(
        `Импортировано ${result.stats.parsed} дверей «Браво». В наличии: ${inStock}, под заказ: ${notStock}. Обновите страницу каталога.`
      );
    } catch {
      setBravoError("Не удалось загрузить файл. Попробуйте снова.");
      setBravoStatus("error");
    } finally {
      if (jsonInputRef.current) jsonInputRef.current.value = "";
    }
  };

  // ===== Браво JSON (по ссылке) =====
  const handleUrlImport = async () => {
    if (!jsonUrl.trim()) return;
    setBravoStatus("parsing");
    setBravoError(null);
    setBravoPreview(null);
    setNotice(null);

    try {
      // Сначала пробуем скачать JSON прямо из браузера —
      // сервер в облачном окружении может не иметь выхода в интернет
      let downloadedText: string | null = null;
      try {
        const directRes = await fetch(jsonUrl.trim(), {
          redirect: "follow",
          signal: AbortSignal.timeout(60_000),
        });
        if (directRes.ok) {
          downloadedText = await directRes.text();
        }
      } catch {
        // CORS или сетевая ошибка — попробуем через сервер
      }

      const res = downloadedText
        ? await fetch("/api/import", {
            method: "POST",
            headers: { "Content-Type": "text/plain; charset=utf-8" },
            body: downloadedText,
          })
        : await fetch("/api/import", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url: jsonUrl.trim() }),
          });

      const result = await res.json();

      if (!res.ok || !result.ok) {
        setBravoError(result.error ?? "Не удалось загрузить данные по ссылке.");
        setBravoStatus("error");
        return;
      }

      setBravoPreview({
        total: result.stats.total,
        parsed: result.stats.parsed,
        skipped: result.stats.skipped,
        errors: result.errors ?? [],
        inStockCount: result.debug?.inStockCount,
        notInStockCount: result.debug?.notInStockCount,
        allFields: result.debug?.allFields,
        nestedDetails: result.debug?.nestedDetails,
        categoryDistribution: result.debug?.categoryDistribution,
        skipReasons: result.debug?.skipReasons,
        resolvedProperties: result.debug?.resolvedProperties,
        topLevelKeys: result.debug?.topLevelKeys,
        propertyMapSizes: result.debug?.propertyMapSizes,
        allPropertyNames: result.debug?.allPropertyNames,
        labelDistribution: result.debug?.labelDistribution,
        allDoorFields: result.debug?.allDoorFields,
        topLevelArrayShapes: result.debug?.topLevelArrayShapes,
        stockKeywordHits: result.debug?.stockKeywordHits,
      });
      setBravoStatus("done");
      const inStock = result.debug?.inStockCount ?? 0;
      const notStock = result.debug?.notInStockCount ?? 0;
      setNotice(
        `Импортировано ${result.stats.parsed} дверей «Браво». В наличии: ${inStock}, под заказ: ${notStock}. Обновите страницу каталога.`
      );
    } catch {
      setBravoError(
        "Не удалось загрузить данные по ссылке. Сервер не может скачать файл, а браузер заблокирован CORS. Сохраните json.php как файл и загрузите его кнопкой «Или загрузить файл» ниже."
      );
      setBravoStatus("error");
    }
  };

  // ===== Аэлита (папки с изображениями) =====
  const handleAelitaImages = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const fileList = event.target.files;
    if (!fileList || fileList.length === 0) return;

    const files = Array.from(fileList);

    setAelitaStatus("parsing");
    setAelitaError(null);
    setNotice(null);
    setAelitaProgress({ current: 0, total: files.length });

    // Сбрасываем накопленные изображения
    await fetch("/api/import-aelita", { method: "DELETE" }).catch(() => {});

    let uploaded = 0;
    let failed: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      // Извлекаем имя коллекции из пути файла (webkitRelativePath)
      // Формат: "ИмяПапки/файл.jpg" или "ИмяПапки/Подпапка/файл.jpg"
      const relPath =
        (file as File & { webkitRelativePath?: string }).webkitRelativePath ??
        file.name;
      const pathParts = relPath.split(/[\\/]/).filter(Boolean);
      // Коллекция = первая папка в пути, или «Аэлита» если файл без папки
      const collectionName = pathParts.length > 1 ? pathParts[0] : "Аэлита";

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("collection", collectionName);

        const res = await fetch("/api/import-aelita", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          let msg = `Ошибка (${res.status})`;
          try {
            const result = await res.json();
            msg = result.error ?? msg;
          } catch {
            // сервер вернул HTML
          }
          failed.push(`${file.name}: ${msg}`);
        } else {
          uploaded++;
        }
      } catch {
        failed.push(`${file.name}: нет соединения`);
      }
      setAelitaProgress({ current: i + 1, total: files.length });
    }

    if (uploaded === 0) {
      setAelitaError(
        `Не удалось загрузить ни одного изображения. ${failed.slice(0, 3).join("; ")}`
      );
      setAelitaStatus("error");
      setAelitaProgress(null);
      return;
    }

    // Создаём товары из накопленных изображений
    try {
      const finalizeRes = await fetch("/api/import-aelita", {
        method: "PUT",
      });
      const finalizeResult = await finalizeRes.json();

      if (!finalizeRes.ok || !finalizeResult.ok) {
        setAelitaError(
          finalizeResult.error ??
            "Изображения загружены, но не удалось создать товары."
        );
        setAelitaStatus("error");
        setAelitaProgress(null);
        return;
      }

      setAelitaStatus("done");
      setNotice(
        `Импортировано ${finalizeResult.stats.parsed} дверей «Аэлита» из ${finalizeResult.stats.total} изображений. Все двери — под заказ, цена по запросу. Обновите страницу каталога.` +
          (failed.length > 0 ? ` Не загружено: ${failed.length} файлов.` : "")
      );
    } catch {
      setAelitaError(
        "Изображения загружены, но не удалось создать товары. Попробуйте ещё раз."
      );
      setAelitaStatus("error");
    } finally {
      setAelitaProgress(null);
    }
  };

  const handleClearImported = async () => {
    setBravoStatus("saving");
    setNotice(null);
    try {
      await fetch("/api/import", { method: "DELETE" });
      setNotice(
        "Импортированные товары удалены. В каталоге снова только демо-данные."
      );
    } catch {
      setBravoError("Не удалось очистить импортированные товары");
      setBravoStatus("error");
    } finally {
      setBravoStatus("idle");
      setBravoPreview(null);
    }
  };

  const validRows = imported.filter((r) => r._errors.length === 0);
  const invalidRows = imported.filter((r) => r._errors.length > 0);

  const handleConfirmImport = () => {
    setImported([]);
    setExcelStatus("idle");
    setNotice(
      `Предпросмотр завершён: ${validRows.length} валидных строк. Для импорта Excel подключите базу данных.`
    );
  };

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
            Админка
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Управление товарами, импорт из Excel и выгрузки «Браво» (JSON)
          </p>
        </div>
        <Button onClick={handleDownloadTemplate} variant="outline">
          <Download className="h-4 w-4" />
          Скачать шаблон Excel
        </Button>
      </div>

      <Separator className="my-6" />

      {/* Импорт JSON из выгрузки Браво */}
      <section className="rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
          <FileJson className="h-5 w-5 text-primary" />
          Импорт выгрузки «Браво» (JSON)
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Сервер сам скачает JSON с сайта dveri.com — вставьте адрес выгрузки{" "}
          <code className="rounded bg-muted px-1">json.php</code> ниже.
          Парсер автоматически разберёт категории, цвета, цены и изображения
          межкомнатных дверей.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Input
            type="url"
            value={jsonUrl}
            onChange={(e) => setJsonUrl(e.target.value)}
            placeholder="https://dveri.com/json.php"
            className="flex-1 min-w-60"
          />
          <Button
            onClick={handleUrlImport}
            disabled={bravoStatus === "parsing" || !jsonUrl.trim()}
          >
            {bravoStatus === "parsing" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Загрузить по ссылке
          </Button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            ref={jsonInputRef}
            type="file"
            accept=".json,.php,application/json"
            onChange={handleJsonChange}
            className="hidden"
            id="json-upload"
          />
          <Button asChild variant="outline">
            <Label htmlFor="json-upload" className="cursor-pointer">
              {bravoStatus === "parsing" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Или загрузить файл
            </Label>
          </Button>
          {bravoPreview && (
            <Button
              variant="outline"
              onClick={handleClearImported}
              disabled={bravoStatus === "saving"}
            >
              {bravoStatus === "saving" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Очистить импорт
            </Button>
          )}
        </div>

        {bravoError && (
          <div className="mt-4 flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <XCircle className="h-4 w-4 shrink-0" />
            {bravoError}
          </div>
        )}

        {bravoPreview && bravoStatus === "done" && (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="flex items-center gap-1.5 font-medium text-primary">
                <CheckCircle2 className="h-4 w-4" />
                Импортировано: {bravoPreview.parsed}
              </span>
              {bravoPreview.skipped > 0 && (
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  Пропущено (не двери/без названия): {bravoPreview.skipped}
                </span>
              )}
              <span className="text-muted-foreground">
                Всего записей: {bravoPreview.total}
              </span>
            </div>
            {bravoPreview.skipReasons &&
              Object.keys(bravoPreview.skipReasons).length > 0 && (
                <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                  Причины пропуска:{" "}
                  {Object.entries(bravoPreview.skipReasons)
                    .map(([k, v]) => `${k} (${v})`)
                    .join(" · ")}
                </div>
              )}
            {bravoPreview.errors.length > 0 && (
              <div className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                {bravoPreview.errors.join(" · ")}
              </div>
            )}
            {bravoPreview.inStockCount !== undefined && (
              <div className="rounded-md bg-muted px-3 py-2 text-xs">
                <p className="font-medium">Отладка наличия:</p>
                <p className="text-muted-foreground">
                  В наличии: {bravoPreview.inStockCount} · Под заказ:{" "}
                  {bravoPreview.notInStockCount}
                </p>

                {/* Распределение по категориям */}
                {bravoPreview.categoryDistribution &&
                  bravoPreview.categoryDistribution.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Категории (топ-20):
                      </p>
                      <div className="space-y-0.5 font-mono text-[10px] text-muted-foreground">
                        {bravoPreview.categoryDistribution.map((cat) => (
                          <div key={cat.categoryId} className="flex gap-1">
                            <span
                              className={
                                cat.isDoor
                                  ? "text-green-600 font-medium"
                                  : "text-muted-foreground"
                              }
                            >
                              {cat.isDoor ? "✓" : "✗"}
                            </span>
                            <span className="text-foreground">
                              {cat.title}
                            </span>
                            <span className="text-muted-foreground">
                              (id={cat.categoryId}, {cat.count})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {bravoPreview.allFields &&
                Object.keys(bravoPreview.allFields).length > 0 ? (
                  <div className="mt-2">
                    <p className="mb-1 text-muted-foreground">
                      Поля первой двери:
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10px] text-muted-foreground">
                      {Object.entries(bravoPreview.allFields).map(
                        ([k, v]) => (
                          <span key={k}>
                            <span className="text-foreground">{k}</span>
                            {"="}
                            {String(v)}
                          </span>
                        )
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 text-muted-foreground">
                    Поля двери не получены
                  </p>
                )}

                {/* Содержимое массивов properties / options */}
                {bravoPreview.nestedDetails &&
                  Object.keys(bravoPreview.nestedDetails).length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Содержимое properties / options:
                      </p>
                      <div className="space-y-1.5 font-mono text-[10px] text-muted-foreground">
                        {Object.entries(bravoPreview.nestedDetails).map(
                          ([arrKey, items]) => (
                            <div key={arrKey}>
                              <span className="text-foreground font-medium">
                                {arrKey}:
                              </span>
                              {Array.isArray(items) &&
                                items.map((item, i) => (
                                  <div
                                    key={i}
                                    className="ml-3 mt-0.5 border-l border-border pl-2"
                                  >
                                    {typeof item === "object" &&
                                    item !== null ? (
                                      Object.entries(
                                        item as Record<string, unknown>
                                      ).map(([k, v]) => (
                                        <div key={k}>
                                          <span className="text-foreground">
                                            {k}
                                          </span>
                                          =
                                          {String(v)}
                                        </div>
                                      ))
                                    ) : (
                                      <span>{String(item)}</span>
                                    )}
                                  </div>
                                ))}
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  )}

                {/* Словари свойств: размеры и топ-ключи JSON */}
                {bravoPreview.propertyMapSizes &&
                  (bravoPreview.propertyMapSizes.defs > 0 ||
                    bravoPreview.propertyMapSizes.values > 0) && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Словари свойств: {bravoPreview.propertyMapSizes.defs}{" "}
                        определений,{" "}
                        {bravoPreview.propertyMapSizes.values} значений
                      </p>
                      {bravoPreview.topLevelKeys &&
                        bravoPreview.topLevelKeys.length > 0 && (
                          <p className="font-mono text-[10px] text-muted-foreground">
                            Ключи JSON:{" "}
                            {bravoPreview.topLevelKeys.join(", ")}
                          </p>
                        )}
                    </div>
                  )}

                {/* Свойства первой двери, разрешённые через словари */}
                {bravoPreview.resolvedProperties &&
                  bravoPreview.resolvedProperties.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Свойства первой двери (разрешённые):
                      </p>
                      <div className="space-y-0.5 font-mono text-[10px] text-muted-foreground">
                        {bravoPreview.resolvedProperties.map((rp) => (
                          <div key={rp.propertyId} className="flex gap-1">
                            <span className="text-foreground">
                              {rp.propertyName}
                            </span>
                            <span>→</span>
                            <span className="text-foreground">
                              {rp.valueText || "(пусто)"}
                            </span>
                            <span className="text-muted-foreground">
                              (id={rp.propertyId}
                              {rp.valueId !== null &&
                                `, val=${rp.valueId}`}
                              )
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Все поля дверей */}
                {bravoPreview.allDoorFields &&
                  bravoPreview.allDoorFields.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Все поля дверей ({bravoPreview.allDoorFields.length}):
                      </p>
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[10px] text-muted-foreground">
                        {bravoPreview.allDoorFields.map((f) => (
                          <span
                            key={f}
                            className={
                              STOCK_FIELD_HIGHLIGHT.some((kw) =>
                                f.toLowerCase().includes(kw)
                              )
                                ? "rounded bg-amber-500/20 px-1 text-amber-700 dark:text-amber-400"
                                : "text-foreground"
                            }
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Распределение label */}
                {bravoPreview.labelDistribution &&
                  bravoPreview.labelDistribution.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Значения поля «label»:
                      </p>
                      <div className="flex flex-wrap gap-x-3 gap-y-0.5 font-mono text-[10px]">
                        {bravoPreview.labelDistribution.map((l) => (
                          <span key={l.label}>
                            <span className="text-foreground">{l.label}</span>
                            <span className="text-muted-foreground">
                              {" "}
                              ({l.count})
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Попадания складских ключевых слов */}
                {bravoPreview.stockKeywordHits &&
                  bravoPreview.stockKeywordHits.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 font-medium text-amber-600 dark:text-amber-400">
                        ⚠ Найдены складские ключевые слова:
                      </p>
                      <div className="space-y-1 font-mono text-[10px] text-muted-foreground">
                        {bravoPreview.stockKeywordHits.map((hit, i) => (
                          <div key={i} className="border-l border-border pl-2">
                            <span className="text-foreground">{hit.field}</span>
                            <span className="text-muted-foreground">
                              {" "}
                              [{hit.source}] ×{hit.count}
                            </span>
                            <div className="text-foreground">
                              {hit.sampleValues.join(" | ")}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                {(!bravoPreview.stockKeywordHits ||
                  bravoPreview.stockKeywordHits.length === 0) &&
                  bravoPreview.inStockCount === 0 && (
                    <p className="mt-2 font-medium text-amber-600 dark:text-amber-400">
                      ⚠ Складские ключевые слова не найдены ни в одном поле
                      товаров. Информация о наличии может отсутствовать в выгрузке.
                    </p>
                  )}

                {/* Структура верхнеуровневых массивов JSON */}
                {bravoPreview.topLevelArrayShapes &&
                  bravoPreview.topLevelArrayShapes.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Верхнеуровневые массивы JSON:
                      </p>
                      <div className="space-y-0.5 font-mono text-[10px] text-muted-foreground">
                        {bravoPreview.topLevelArrayShapes.map((arr) => (
                          <div key={arr.key}>
                            <span className="text-foreground">{arr.key}</span>
                            <span className="text-muted-foreground">
                              {" "}
                              [{arr.length}]
                              {arr.firstItemFields &&
                                ` → {${arr.firstItemFields.join(", ")}}`}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {/* Все названия свойств/атрибутов */}
                {bravoPreview.allPropertyNames &&
                  bravoPreview.allPropertyNames.length > 0 && (
                    <div className="mt-2">
                      <p className="mb-1 text-muted-foreground">
                        Все свойства в словаре (
                        {bravoPreview.allPropertyNames.length}):
                      </p>
                      <div className="flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[10px] text-muted-foreground">
                        {bravoPreview.allPropertyNames.map((p) => (
                          <span
                            key={p.id}
                            className={
                              STOCK_FIELD_HIGHLIGHT.some((kw) =>
                                p.name.toLowerCase().includes(kw)
                              )
                                ? "rounded bg-amber-500/20 px-1 text-amber-700 dark:text-amber-400"
                                : ""
                            }
                          >
                            {p.name || `#${p.id}`}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Импорт Аэлиты — загрузка папок с коллекциями */}
      <section className="mt-6 rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
          <Archive className="h-5 w-5 text-primary" />
          Импорт дверей «Аэлита» (папки с коллекциями)
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Выберите папку с коллекцией дверей — имя папки станет названием
          коллекции, а изображения внутри — товарами. Можно выбрать папку,
          содержащую несколько папок-коллекций. Все двери «Аэлиты» — под заказ,
          цена по запросу.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={zipInputRef}
            type="file"
            onChange={handleAelitaImages}
            className="hidden"
            id="aelita-images-upload"
            // @ts-expect-error — webkitdirectory не в типах React
            webkitdirectory=""
            directory=""
            multiple
          />
          <Button asChild>
            <Label htmlFor="aelita-images-upload" className="cursor-pointer">
              {aelitaStatus === "parsing" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Выбрать папку с коллекциями
            </Label>
          </Button>
        </div>

        {aelitaProgress && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Загрузка изображений…
              </span>
              <span className="font-medium">
                {aelitaProgress.current} / {aelitaProgress.total}
              </span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{
                  width: `${Math.round((aelitaProgress.current / aelitaProgress.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {aelitaError && (
          <div className="mt-4 flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <XCircle className="h-4 w-4 shrink-0" />
            {aelitaError}
          </div>
        )}
      </section>

      {/* Импорт Excel */}
      <section className="mt-6 rounded-xl border border-border bg-card p-5 shadow-card sm:p-6">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold">
          <FileSpreadsheet className="h-5 w-5 text-primary" />
          Импорт из Excel
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Заполните шаблон колонками: название, фабрика (bravo/aelita),
          коллекция, материал, покрытие, цвета, открывание, размеры, цена,
          скидка, описание, изображение, наличие, популярная.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileChange}
            className="hidden"
            id="excel-upload"
          />
          <Button asChild variant="outline">
            <Label htmlFor="excel-upload" className="cursor-pointer">
              {excelStatus === "parsing" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              Загрузить Excel
            </Label>
          </Button>
          <Button onClick={handleDownloadTemplate} variant="ghost" size="sm">
            <Download className="h-4 w-4" />
            Шаблон
          </Button>
        </div>

        {excelError && (
          <div className="mt-4 flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            <XCircle className="h-4 w-4 shrink-0" />
            {excelError}
          </div>
        )}

        {excelStatus === "parsed" && imported.length > 0 && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="flex items-center gap-1.5 font-medium text-primary">
                <CheckCircle2 className="h-4 w-4" />
                Готово к импорту: {validRows.length}
              </span>
              {invalidRows.length > 0 && (
                <span className="flex items-center gap-1.5 text-destructive">
                  <XCircle className="h-4 w-4" />
                  С ошибками: {invalidRows.length}
                </span>
              )}
              <span className="text-muted-foreground">
                Всего строк: {imported.length}
              </span>
            </div>

            <div className="max-h-80 overflow-auto rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10">№</TableHead>
                    <TableHead>Название</TableHead>
                    <TableHead>Фабрика</TableHead>
                    <TableHead>Коллекция</TableHead>
                    <TableHead className="text-right">Цена</TableHead>
                    <TableHead>Скидка</TableHead>
                    <TableHead>Статус</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {imported.map((row) => (
                    <TableRow key={row._row}>
                      <TableCell className="text-muted-foreground">
                        {row._row}
                      </TableCell>
                      <TableCell className="font-medium">
                        {row.name || "—"}
                      </TableCell>
                      <TableCell>{row.factory || "—"}</TableCell>
                      <TableCell>{row.collection || "—"}</TableCell>
                      <TableCell className="text-right">
                        {row.price ? formatPrice(row.price) : "—"}
                      </TableCell>
                      <TableCell>
                        {row.discountPercent
                          ? `${row.discountPercent}%`
                          : "—"}
                      </TableCell>
                      <TableCell>
                        {row._errors.length === 0 ? (
                          <Badge variant="secondary" className="gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            ОК
                          </Badge>
                        ) : (
                          <Badge variant="destructive" className="gap-1">
                            <XCircle className="h-3 w-3" />
                            {row._errors.join(", ")}
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleConfirmImport}
                disabled={validRows.length === 0}
              >
                <PlusCircle className="h-4 w-4" />
                Импортировать {validRows.length} товаров
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setImported([]);
                  setExcelStatus("idle");
                }}
              >
                Отмена
              </Button>
            </div>
          </div>
        )}
      </section>

      {notice && (
        <div className="mt-6 flex items-start gap-2 rounded-md bg-primary/10 px-4 py-3 text-sm text-primary">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Список товаров */}
      <section className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-serif text-xl font-semibold">
            Товары каталога
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              {filtered.length} из {products.length}
            </span>
          </h2>
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию, коллекции…"
              className="pl-9"
            />
          </div>
        </div>

        <div className="mt-4 overflow-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14" />
                <TableHead>Название</TableHead>
                <TableHead>Фабрика</TableHead>
                <TableHead>Коллекция</TableHead>
                <TableHead>Материал</TableHead>
                <TableHead className="text-right">Цена</TableHead>
                <TableHead className="text-right">Скидка</TableHead>
                <TableHead>Наличие</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((product) => {
                const factory = getFactory(product.factory);
                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="relative h-12 w-9 overflow-hidden rounded bg-muted">
                        <Image
                          src={product.images[0]}
                          alt={product.name}
                          fill
                          sizes="36px"
                          className="object-cover"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {product.name}
                    </TableCell>
                    <TableCell>{factory?.name}</TableCell>
                    <TableCell>{product.collection}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {product.material}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatPrice(product.price)}
                    </TableCell>
                    <TableCell className="text-right">
                      {product.discountPercent ? (
                        <Badge className="gap-1">
                          −{product.discountPercent}%
                        </Badge>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell>
                      {product.inStock ? (
                        <Badge variant="secondary">В наличии</Badge>
                      ) : (
                        <Badge variant="outline">Под заказ</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </section>
    </main>
  );
}
