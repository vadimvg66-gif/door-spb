import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, MapPin, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  FACTORIES,
  formatPrice,
} from "@/lib/doors/data";
import { getAllProducts, getAllCollections } from "@/lib/doors/catalog-data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Фабрики — ДВЕРИ СПб",
  description:
    "Межкомнатные двери от фабрик «Браво» и «Аэлита». Коллекции, материалы и условия сотрудничества.",
};

export default async function FactoriesPage() {
  const PRODUCTS = await getAllProducts();
  const COLLECTIONS = await getAllCollections();
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
          Производители дверей
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
          Наши фабрики
        </h1>
        <p className="mt-3 text-muted-foreground">
          Мы работаем напрямую с производителями «Браво» и «Аэлита» — без
          посредников. Это честные цены, заводская гарантия и доступ ко всем
          коллекциям, включая изготовление под нестандартные проёмы.
        </p>
      </header>

      <Separator className="my-10" />

      <div className="space-y-10">
        {FACTORIES.map((factory) => {
          const factoryProducts = PRODUCTS.filter(
            (p) => p.factory === factory.slug
          );
          const factoryCollections = COLLECTIONS.filter(
            (c) => c.factory === factory.slug
          );
          const minPrice = Math.min(...factoryProducts.map((p) => p.price));
          const hasDiscounts = factoryProducts.some(
            (p) => p.discountPercent && p.discountPercent > 0
          );

          return (
            <article
              key={factory.slug}
              className="overflow-hidden rounded-xl border border-border bg-card shadow-card"
            >
              <div className="grid gap-0 md:grid-cols-[2fr_3fr]">
                <div className="relative aspect-[4/3] md:aspect-auto">
                  <Image
                    src={factory.image}
                    alt={`Фабрика ${factory.name}`}
                    fill
                    sizes="(max-width: 768px) 90vw, 40vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-col gap-4 p-6 sm:p-8">
                  <div className="flex items-center gap-4">
                    <Image
                      src={factory.logo}
                      alt={`Логотип ${factory.name}`}
                      width={120}
                      height={40}
                      className={
                        "h-10 w-auto rounded p-1 object-contain " +
                        (factory.slug === "aelita" ? "bg-[#be0633]" : "bg-white")
                      }
                    />
                    <div>
                      <h2 className="font-serif text-3xl font-semibold">
                        {factory.name}
                      </h2>
                      <p className="mt-1 text-sm uppercase tracking-wider text-muted-foreground">
                        {factory.tagline}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {factory.about}
                  </p>

                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
                    <span className="flex items-center gap-1.5 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      {factory.country}
                    </span>
                    <span className="text-muted-foreground">
                      Коллекций: {factoryCollections.length}
                    </span>
                    <span className="text-muted-foreground">
                      Моделей в каталоге: {factoryProducts.length}
                    </span>
                    <span className="font-medium">
                      Цены от {formatPrice(minPrice)}
                    </span>
                  </div>

                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Button asChild>
                      <Link href={`/catalog?factory=${factory.slug}`}>
                        Двери {factory.name}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    {hasDiscounts && (
                      <Button asChild variant="outline">
                        <Link href="/discounts">Скидки {factory.name}</Link>
                      </Button>
                    )}
                    <Button asChild variant="ghost">
                      <a href={factory.site} target="_blank" rel="noreferrer">
                        <Globe className="h-4 w-4" />
                        Сайт фабрики
                      </a>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Коллекции фабрики */}
              <div className="border-t border-border bg-secondary/30 p-6 sm:p-8">
                <h3 className="font-serif text-xl font-semibold">
                  Коллекции {factory.name}
                </h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {factoryCollections.map((collection) => (
                    <Link
                      key={`${collection.factory}-${collection.name}`}
                      href={`/catalog?factory=${collection.factory}&collection=${encodeURIComponent(collection.name)}`}
                      className="group overflow-hidden rounded-lg border border-border bg-card transition-shadow hover:shadow-card"
                    >
                      <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                        <Image
                          src={collection.image}
                          alt={`Коллекция ${collection.name}`}
                          fill
                          sizes="(max-width: 640px) 90vw, 20vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="p-3">
                        <p className="font-serif text-base font-semibold">
                          {collection.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {collection.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
