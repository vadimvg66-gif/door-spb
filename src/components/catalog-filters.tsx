"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { pluralModels } from "@/lib/doors/filters";
import { FACTORIES, OPENING_TYPES } from "@/lib/doors/data";
import type { Collection } from "@/lib/doors/types";
import {
  PRICE_MAX,
  PRICE_MIN,
  buildCatalogQuery,
  type CatalogFilterState,
} from "@/lib/doors/filters";

type Counts = {
  factory: Record<string, number>;
  collection: Record<string, number>;
  material: Record<string, number>;
  coating: Record<string, number>;
  color: Record<string, number>;
  opening: Record<string, number>;
};

export type { Counts };

export type FilterValues = {
  collections: Collection[];
  materials: string[];
  coatings: string[];
  colors: string[];
};

type Props = {
  state: CatalogFilterState;
  counts: Counts;
  productCount: number;
  values: FilterValues;
  /** Мобильная панель закрывает шторку после применения фильтра */
  onApplied?: () => void;
};

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <h3 className="text-sm font-semibold">{title}</h3>
      {children}
    </div>
  );
}

export function CatalogFilters({ state, counts, productCount, values, onApplied }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const apply = (overrides: Partial<CatalogFilterState>) => {
    const query = buildCatalogQuery(state, { page: 1, ...overrides });
    startTransition(() => {
      onApplied?.();
      router.push(query ? `/catalog?${query}` : "/catalog");
    });
  };

  const toggle = (
    key: "factory" | "collection" | "material" | "coating" | "color" | "opening",
    value: string
  ) => {
    const current = state[key] as string[];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    apply({ [key]: next } as Partial<CatalogFilterState>);
  };

  const priceChanged = state.minPrice > PRICE_MIN || state.maxPrice < PRICE_MAX;

  return (
    <div className="relative space-y-5 rounded-xl border border-border bg-card p-5 shadow-card">
      {pending && (
        <Loader2 className="absolute right-4 top-4 h-4 w-4 animate-spin text-muted-foreground" />
      )}

      <div className="flex items-center justify-between gap-2">
        <h2 className="font-serif text-xl font-semibold">Фильтры</h2>
        <span className="text-sm text-muted-foreground">
          {productCount} {pluralModels(productCount)}
        </span>
      </div>

      <Separator />

      <FilterGroup title="Фабрики">
        {FACTORIES.map((factory) => (
          <FilterCheck
            key={factory.slug}
            group="factory"
            checked={state.factory.includes(factory.slug)}
            disabled={
              (counts.factory[factory.slug] ?? 0) === 0 &&
              !state.factory.includes(factory.slug)
            }
            label={factory.name}
            count={counts.factory[factory.slug] ?? 0}
            onToggle={() => toggle("factory", factory.slug)}
          />
        ))}
      </FilterGroup>

      <Separator />

      <FilterGroup title="Коллекции">
        {FACTORIES.map((factory) => (
          <div key={factory.slug} className="space-y-1.5">
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              {factory.name}
            </p>
            {values.collections.filter((c) => c.factory === factory.slug).map(
              (collection) => (
                <FilterCheck
                  key={collection.name}
                  group="collection"
                  checked={state.collection.includes(collection.name)}
                  disabled={
                    (counts.collection[collection.name] ?? 0) === 0 &&
                    !state.collection.includes(collection.name)
                  }
                  label={collection.name}
                  count={counts.collection[collection.name] ?? 0}
                  onToggle={() => toggle("collection", collection.name)}
                />
              )
            )}
          </div>
        ))}
      </FilterGroup>

      <Separator />

      <FilterGroup title="Материал">
        {values.materials.map((material) => (
          <FilterCheck
            key={material}
            group="material"
            checked={state.material.includes(material)}
            disabled={
              (counts.material[material] ?? 0) === 0 &&
              !state.material.includes(material)
            }
            label={material}
            count={counts.material[material] ?? 0}
            onToggle={() => toggle("material", material)}
          />
        ))}
      </FilterGroup>

      <Separator />

      <FilterGroup title="Покрытия">
        {values.coatings.map((coating) => (
          <FilterCheck
            key={coating}
            group="coating"
            checked={state.coating.includes(coating)}
            disabled={
              (counts.coating[coating] ?? 0) === 0 &&
              !state.coating.includes(coating)
            }
            label={coating}
            count={counts.coating[coating] ?? 0}
            onToggle={() => toggle("coating", coating)}
          />
        ))}
      </FilterGroup>

      <Separator />

      <FilterGroup title="Цвет">
        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
          {values.colors.map((color) => (
            <FilterCheck
              key={color}
              group="color"
              checked={state.color.includes(color)}
              disabled={
                (counts.color[color] ?? 0) === 0 && !state.color.includes(color)
              }
              label={color}
              count={counts.color[color] ?? 0}
              onToggle={() => toggle("color", color)}
            />
          ))}
        </div>
      </FilterGroup>

      <Separator />

      <FilterGroup title="Тип открывания">
        {OPENING_TYPES.map((opening) => (
          <FilterCheck
            key={opening}
            group="opening"
            checked={state.opening.includes(opening)}
            disabled={
              (counts.opening[opening] ?? 0) === 0 &&
              !state.opening.includes(opening)
            }
            label={opening}
            count={counts.opening[opening] ?? 0}
            onToggle={() => toggle("opening", opening)}
          />
        ))}
      </FilterGroup>

      <Separator />

      <FilterGroup title="Цена, ₽">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{state.minPrice.toLocaleString("ru-RU")}</span>
          <span>{state.maxPrice.toLocaleString("ru-RU")}</span>
        </div>
        <Slider
          aria-label="Диапазон цены"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={100}
          value={[state.minPrice, state.maxPrice]}
          onValueCommit={(v) => apply({ minPrice: v[0], maxPrice: v[1] })}
        />
        {priceChanged && (
          <button
            type="button"
            onClick={() => apply({ minPrice: PRICE_MIN, maxPrice: PRICE_MAX })}
            className="text-xs text-primary hover:underline"
          >
            Сбросить цену
          </button>
        )}
      </FilterGroup>

      <Separator />

      <FilterGroup title="Скидки">
        <FilterCheck
          group="discount"
          checked={state.discountOnly}
          label="Только со скидкой"
          onToggle={() => apply({ discountOnly: !state.discountOnly })}
        />
      </FilterGroup>

      <Separator />

      <FilterGroup title="Наличие">
        <FilterCheck
          group="stock"
          checked={state.inStockOnly}
          label="Только в наличии"
          onToggle={() => apply({ inStockOnly: !state.inStockOnly })}
        />
      </FilterGroup>
    </div>
  );
}

function FilterCheck({
  checked,
  disabled,
  label,
  count,
  group,
  onToggle,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  count?: number;
  group: string;
  onToggle: () => void;
}) {
  const id = `f-${group}-${label.replace(/\s+/g, "-").toLowerCase()}`;
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Checkbox
        id={id}
        checked={checked}
        disabled={disabled}
        onCheckedChange={onToggle}
        className="shrink-0"
      />
      <Label
        htmlFor={id}
        className="min-w-0 flex-1 cursor-pointer break-words text-sm font-normal leading-snug peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
      >
        {label}
      </Label>
      {typeof count === "number" && (
        <span className="shrink-0 text-xs text-muted-foreground">{count}</span>
      )}
    </div>
  );
}
