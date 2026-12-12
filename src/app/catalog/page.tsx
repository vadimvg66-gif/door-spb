import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/product-card";
import { InfiniteProductGrid } from "@/components/infinite-product-grid";
import { CatalogFilters, type FilterValues } from "@/components/catalog-filters";
import { CatalogSort } from "@/components/catalog-sort";
import { MobileCatalogFilters } from "@/components/mobile-catalog-filters";
import { getAllProducts, getAllCollections } from "@/lib/doors/catalog-data";
import {
  applyCatalogFilters,
  computeFilterCounts,
  parseCatalogFilters,
  pluralModels,
} from "@/lib/doors/filters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Каталог дверей «Браво» и «Аэлита»",
  description:
    "Межкомнатные двери фабрик «Браво» и «Аэлита»: эмаль, шпон, экошпон. Фильтры по фабрике, коллекции, материалу, размерам и цене.",
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const PRODUCTS = await getAllProducts();
  const COLLECTIONS = await getAllCollections();
  const state = parseCatalogFilters(sp);
  const counts = computeFilterCounts(PRODUCTS);
  const filtered = applyCatalogFilters(PRODUCTS, state);

  const filterValues: FilterValues = {
    collections: COLLECTIONS,
    materials: [...new Set(PRODUCTS.map((p) => p.material))].sort(),
    coatings: [...new Set(PRODUCTS.map((p) => p.coating))].sort(),
    colors: [...new Set(PRODUCTS.flatMap((p) => p.colors))].sort(),
  };

  const heading = state.factory.length === 1
    ? `Двери ${state.factory[0] === "bravo" ? "«Браво»" : "«Аэлита»"}`
    : "Каталог дверей";

  return (
    <main className="mx-auto w-full max-w-[1800px] px-4 py-8 sm:px-6">
      <nav aria-label="Хлебные крошки" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Главная
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">Каталог</span>
      </nav>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
            {heading}
          </h1>
          <p className="mt-1.5 text-muted-foreground">
            {filtered.length} {pluralModels(filtered.length)} в наличии и под заказ
          </p>
        </div>
        <div className="sticky top-24 z-20 flex items-center gap-2 rounded-lg border border-border bg-background/95 px-2 py-1.5 shadow-card backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <MobileCatalogFilters
            state={state}
            counts={counts}
            filteredCount={filtered.length}
            values={filterValues}
          />
          <CatalogSort state={state} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <CatalogFilters
              state={state}
              counts={counts}
              productCount={filtered.length}
              values={filterValues}
            />
          </div>
        </aside>

        <section>
          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
              <p className="font-serif text-2xl font-semibold">
                Ничего не найдено
              </p>
              <p className="mt-2 text-muted-foreground">
                Попробуйте снять часть фильтров или сбросить их полностью
              </p>
              <Button asChild className="mt-5" variant="outline">
                <Link href="/catalog">Сбросить фильтры</Link>
              </Button>
            </div>
          ) : (
            <InfiniteProductGrid products={filtered} />
          )}
        </section>
      </div>
    </main>
  );
}
