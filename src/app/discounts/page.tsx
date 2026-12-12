import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { getAllProducts } from "@/lib/doors/catalog-data";
import { formatPrice, getFactory } from "@/lib/doors/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Все скидки — ДВЕРИ СПб",
  description:
    "Межкомнатные двери «Браво» и «Аэлита» со скидкой. Специальные цены от фабрик и салона — выбирайте по выгодной стоимости.",
};

export default async function DiscountsPage() {
  const PRODUCTS = await getAllProducts();
  const discounted = [...PRODUCTS]
    .filter((p) => p.discountPercent && p.discountPercent > 0)
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));

  const maxDiscount = discounted[0]?.discountPercent ?? 0;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
          Акции фабрик и салона
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
          Все скидки
        </h1>
        <p className="mt-3 text-muted-foreground">
          Цены указываем сразу — без накруток и скрытых доплат. Максимальная
          выгода сейчас — до {maxDiscount}% на отдельные модели.
        </p>
      </header>

      <Separator className="my-8" />

      {discounted.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-10 text-center shadow-card">
          <p className="font-serif text-2xl font-semibold">
            Сейчас активных скидок нет
          </p>
          <p className="mt-2 text-muted-foreground">
            Загляните в каталог — там всегда есть выгодные предложения.
          </p>
          <Button asChild className="mt-4">
            <Link href="/catalog">Перейти в каталог</Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {discounted.map((product) => {
              const factory = getFactory(product.factory);
              const saving =
                product.oldPrice && product.oldPrice > product.price
                  ? product.oldPrice - product.price
                  : 0;
              return (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-lg border border-border bg-card shadow-card transition-shadow hover:shadow-card-hover"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                    <Image
                      src={product.images[0]}
                      alt={`Скидка на дверь ${product.name}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {product.discountPercent ? (
                      <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                        −{product.discountPercent}%
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {factory?.name} · коллекция {product.collection}
                    </p>
                    <h2 className="font-serif text-xl font-semibold">
                      {product.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {product.material} · {product.coating}
                    </p>

                    <div className="mt-auto flex items-baseline gap-2 pt-3">
                      <span className="text-lg font-semibold text-primary">
                        от {formatPrice(product.price)}
                      </span>
                      {product.oldPrice ? (
                        <span className="text-sm text-muted-foreground line-through">
                          {formatPrice(product.oldPrice)}
                        </span>
                      ) : null}
                    </div>

                    {saving > 0 && (
                      <p className="text-xs text-accent-foreground">
                        Выгода {formatPrice(saving)}
                      </p>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-start gap-4 rounded-xl border border-border bg-secondary/40 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold">
                Не нашли свою модель?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Загляните в полный каталог — там более {PRODUCTS.length} моделей
                от «Браво» и «Аэлита».
              </p>
            </div>
            <Button asChild size="lg">
              <Link href="/catalog">
                Открыть каталог
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
