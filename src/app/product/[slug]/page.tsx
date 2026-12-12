import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductCard } from "@/components/product-card";
import { getAllProducts } from "@/lib/doors/catalog-data";
import { formatPrice, getFactory } from "@/lib/doors/data";

type Params = Promise<{ slug: string }>;

// Разрешаем рендеринг страниц для товаров, которых не было при сборке
// (например, импортированных через админку)
export const dynamicParams = true;
export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getAllProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) return { title: "Дверь не найдена" };
  const factory = getFactory(product.factory);
  return {
    title: `Дверь ${product.name} (${factory?.name ?? product.factory}) — от ${formatPrice(product.price)}`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params;
  const products = await getAllProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) notFound();

  const factory = getFactory(product.factory);
  const similar = products
    .filter((p) => p.id !== product.id && p.factory === product.factory)
    .slice(0, 3);

  const specs: { label: string; value: string }[] = [
    { label: "Фабрика", value: factory?.name ?? product.factory },
    { label: "Коллекция", value: product.collection },
    { label: "Материал полотна", value: product.material },
    { label: "Покрытие", value: product.coating },
    {
      label: "Варианты отделки",
      value: product.colors.join(", "),
    },
    {
      label: "Размеры полотна",
      value: product.sizes
        .slice()
        .sort((a, b) => a.width - b.width)
        .map((s) => `${s.width} × ${s.height}`)
        .join(", "),
    },
    { label: "Тип открывания", value: product.opening.join(", ") },
    {
      label: "Наличие",
      value: product.inStock ? "В наличии в салоне" : "Под заказ (14–21 день)",
    },
  ];

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Хлебные крошки" className="text-sm text-muted-foreground">
        <Link href="/" className="hover:text-primary">
          Главная
        </Link>
        <span className="mx-1.5">/</span>
        <Link href="/catalog" className="hover:text-primary">
          Каталог
        </Link>
        <span className="mx-1.5">/</span>
        <Link
          href={`/catalog?factory=${product.factory}`}
          className="hover:text-primary"
        >
          {factory?.name}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <ProductGallery product={product} />

        <div className="space-y-7">
          <div>
            <p className="text-sm uppercase tracking-wider text-muted-foreground">
              {factory?.name} · коллекция {product.collection}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="font-serif text-4xl font-semibold sm:text-5xl">
                {product.name}
              </h1>
              {product.discountPercent ? (
                <Badge className="bg-accent text-accent-foreground">
                  Скидка {product.discountPercent}%
                </Badge>
              ) : null}
              {!product.inStock && <Badge variant="secondary">Под заказ</Badge>}
            </div>
            <p className="mt-3 max-w-xl text-muted-foreground">
              {product.description}
            </p>
          </div>

          <ProductPurchase product={product} />
        </div>
      </div>

      {/* Характеристики */}
      <section className="mt-14">
        <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
          Характеристики
        </h2>
        <dl className="mt-5 overflow-hidden rounded-xl border border-border bg-card shadow-card">
          {specs.map((spec, index) => (
            <div key={spec.label}>
              {index > 0 && <Separator />}
              <div className="grid gap-1 px-5 py-3.5 sm:grid-cols-[240px_1fr] sm:gap-4">
                <dt className="text-sm text-muted-foreground">{spec.label}</dt>
                <dd className="text-sm font-medium">{spec.value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* Гарантии */}
      <ul className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          "Гарантия фабрики до 3 лет",
          "Замер и доставка по городу",
          "Установка под ключ за 1 день",
        ].map((item) => (
          <li
            key={item}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm shadow-card"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            {item}
          </li>
        ))}
      </ul>

      {/* Похожие двери той же фабрики */}
      {similar.length > 0 && (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-2xl font-semibold sm:text-3xl">
              Ещё двери {factory?.name}
            </h2>
            <Button asChild variant="ghost">
              <Link href={`/catalog?factory=${product.factory}`}>
                Все модели фабрики
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-5 xl:grid-cols-3">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
