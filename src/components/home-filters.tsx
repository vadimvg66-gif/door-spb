import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SizeSelect } from "@/components/size-select";
import { FACTORIES } from "@/lib/doors/data";
import type { Collection, Product } from "@/lib/doors/types";

function FilterTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="font-serif text-lg font-semibold text-foreground">
      {children}
    </h3>
  );
}

export function HomeFilters({
  products,
  collections,
}: {
  products: Product[];
  collections: Collection[];
}) {
  const widthSteps = [
    ...new Set(products.flatMap((p) => p.sizes.map((s) => s.width))),
  ].sort((a, b) => a - b);
  const heightSteps = [
    ...new Set(products.flatMap((p) => p.sizes.map((s) => s.height))),
  ].sort((a, b) => a - b);

  return (
    <div className="flex flex-1 flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-card">
      <div>
        <FilterTitle>Подбор дверей</FilterTitle>
        <p className="mt-1 text-sm text-muted-foreground">
          Фильтры каталога — результат откроется с уже применённым отбором
        </p>
      </div>

      <div className="space-y-2">
        <FilterTitle>Фабрики</FilterTitle>
        <ul className="space-y-1.5 text-sm">
          <li>
            <Link className="hover:text-primary" href="/catalog">
              Все двери
            </Link>
          </li>
          {FACTORIES.map((factory) => {
            const count = products.filter(
              (p) => p.factory === factory.slug
            ).length;
            return (
              <li key={factory.slug} className="flex justify-between gap-2">
                <Link
                  className="hover:text-primary"
                  href={`/catalog?factory=${factory.slug}`}
                >
                  {factory.name}
                </Link>
                <span className="text-muted-foreground">{count}</span>
              </li>
            );
          })}
        </ul>
      </div>

      {FACTORIES.map((factory) => {
        const factoryCollections = collections.filter(
          (c) => c.factory === factory.slug
        );
        if (factoryCollections.length === 0) return null;
        const shown = factoryCollections.slice(0, 6);
        const rest = factoryCollections.length - shown.length;
        return (
          <div key={factory.slug} className="space-y-1.5">
            <FilterTitle>Коллекции · {factory.name}</FilterTitle>
            <ul className="space-y-1.5 text-sm">
              {shown.map((collection) => (
                <li key={collection.name}>
                  <Link
                    className="text-muted-foreground hover:text-primary"
                    href={`/catalog?factory=${collection.factory}&collection=${encodeURIComponent(collection.name)}`}
                  >
                    {collection.name}
                  </Link>
                </li>
              ))}
              {rest > 0 && (
                <li>
                  <Link
                    className="font-medium text-primary hover:underline"
                    href={`/catalog?factory=${factory.slug}`}
                  >
                    Ещё {rest} →
                  </Link>
                </li>
              )}
            </ul>
          </div>
        );
      })}

      <div className="space-y-2">
        <FilterTitle>Материал</FilterTitle>
        <ul className="space-y-1.5 text-sm">
          {[...new Set(products.map((p) => p.material))].sort().map((material) => (
            <li key={material}>
              <Link
                className="text-muted-foreground hover:text-primary"
                href={`/catalog?material=${encodeURIComponent(material)}`}
              >
                {material}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-2">
        <FilterTitle>Покрытия</FilterTitle>
        <ul className="space-y-1.5 text-sm">
          {[...new Set(products.map((p) => p.coating))].sort().map((coating) => (
            <li key={coating}>
              <Link
                className="text-muted-foreground hover:text-primary"
                href={`/catalog?coating=${encodeURIComponent(coating)}`}
              >
                {coating}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {widthSteps.length > 0 && heightSteps.length > 0 && (
        <div className="space-y-2">
          <FilterTitle>Размеры</FilterTitle>
          <SizeSelect widthSteps={widthSteps} heightSteps={heightSteps} />
        </div>
      )}

      <Button asChild className="mt-auto w-full">
        <Link href="/catalog">
          Открыть каталог
          <ArrowRight className="h-4 w-4" />
        </Link>
      </Button>
    </div>
  );
}
