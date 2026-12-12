import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgePercent,
  CheckCircle2,
  Ruler,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HomeFilters } from "@/components/home-filters";
import { getAllProducts, getAllCollections } from "@/lib/doors/catalog-data";
import { FACTORIES, formatPrice } from "@/lib/doors/data";

// Страница зависит от импортированных данных — рендерим при каждом запросе
export const dynamic = "force-dynamic";

const ADVANTAGES = [
  {
    icon: Ruler,
    title: "Замер бесплатно",
    text: "Приедем в удобное время, замерим проёмы и сразу рассчитаем стоимость",
  },
  {
    icon: ShieldCheck,
    title: "Официальный дилер",
    text: "Работаем напрямую с фабриками «Браво» и «Аэлита», гарантия до 3 лет",
  },
  {
    icon: Truck,
    title: "Доставка и установка",
    text: "Привезём до квартиры, установим под ключ и вывезем упаковку",
  },
  {
    icon: BadgePercent,
    title: "Честные скидки",
    text: "Акции фабрик и собственные скидки салона — цены указываем сразу",
  },
];

export default async function HomePage() {
  const PRODUCTS = await getAllProducts();
  const COLLECTIONS = await getAllCollections();
  const DISCOUNTED = [...PRODUCTS]
    .filter((p) => p.discountPercent && p.discountPercent > 0)
    .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));

  // Округляем вниз до сотен — «Более 1400 моделей» при 1410 дверях
  const modelsRound = Math.floor(PRODUCTS.length / 100) * 100;

  return (
    <main>
      {/* Hero */}
      <section className="border-b border-border/60 bg-secondary/40">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center px-4 py-5 text-center sm:px-6 lg:py-7">
          <h1 className="font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
            Двери «Браво» и «Аэлита» под ключ — от замера до установки
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Бесплатный замер, честные цены и гарантия до 3 лет
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {[
              `Более ${modelsRound} моделей в магазине в наличии и под заказ`,
              "Изготовление по нестандартным размерам",
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Наши фабрики — кликабельные логотипы как фильтр */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
          Наши фабрики
        </h2>
        <p className="mt-2 text-muted-foreground">
          Нажмите на логотип, чтобы открыть каталог фабрики
        </p>
        <div className="mt-6 flex flex-wrap gap-4">
          {FACTORIES.map((factory) => (
            <Link
              key={factory.slug}
              href={`/catalog?factory=${factory.slug}`}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card px-6 py-4 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <Image
                src={factory.logo}
                alt={`Логотип ${factory.name}`}
                width={160}
                height={50}
                className={"h-12 w-auto rounded object-contain p-1 " + (factory.slug === "aelita" ? "bg-[#be0633]" : "bg-white")}
              />
              <div>
                <p className="font-serif text-lg font-semibold">
                  {factory.name}
                </p>
                <p className="text-xs text-muted-foreground group-hover:text-primary">
                  Открыть каталог →
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {FACTORIES.map((factory) => {
            const factoryCollections = COLLECTIONS.filter(
              (c) => c.factory === factory.slug
            );
            return (
              <article
                key={factory.slug}
                className="flex flex-col gap-5 overflow-hidden rounded-xl border border-border bg-card shadow-card sm:flex-row"
              >
                <div className="relative aspect-[4/3] sm:aspect-auto sm:w-2/5">
                  <Image
                    src={factory.image}
                    alt={`Фабрика ${factory.name}`}
                    fill
                    sizes="(max-width: 640px) 90vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-serif text-2xl font-semibold">
                    {factory.name}
                  </h3>
                  <p className="mt-1 text-sm uppercase tracking-wider text-muted-foreground">
                    {factory.tagline}
                  </p>
                  <p className="mt-3 text-sm text-muted-foreground">
                    {factory.about}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 pt-4">
                    <Button asChild size="sm">
                      <Link href={`/catalog?factory=${factory.slug}`}>
                        Двери {factory.name}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                    <Button asChild size="sm" variant="outline">
                      <a href={factory.site} target="_blank" rel="noreferrer">
                        Сайт фабрики
                      </a>
                    </Button>
                  </div>
                  <p className="pt-3 text-xs text-muted-foreground">
                    Коллекций в каталоге: {factoryCollections.length}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Подбор дверей (слева) + Скидки месяца (справа) */}
      <section className="border-y border-border/60 bg-secondary/40">
        <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
                Скидки месяца
              </h2>
              <p className="mt-2 text-muted-foreground">
                Специальные цены от фабрик и салона — до конца месяца
              </p>
            </div>
            <Button asChild variant="ghost">
              <Link href="/discounts">
                Смотреть все скидки
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[280px_1fr]">
            <aside className="flex flex-col">
              <HomeFilters products={PRODUCTS} collections={COLLECTIONS} />
            </aside>
            <div className="grid grid-cols-2 content-start gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {DISCOUNTED.slice(0, 20).map((product) => (
                <Link
                  key={product.id}
                  href={`/product/${product.slug}`}
                  className="group relative overflow-hidden rounded-lg transition-shadow hover:shadow-card-hover"
                >
                  <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                    <Image
                      src={product.images[0]}
                      alt={`Скидка на дверь ${product.name}`}
                      fill
                      sizes="(max-width: 768px) 50vw, 20vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    {product.discountPercent ? (
                      <span className="absolute left-3 top-3 z-10 rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-accent-foreground">
                        −{product.discountPercent}%
                      </span>
                    ) : null}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3 pt-8">
                      <p className="font-serif text-sm font-semibold leading-tight text-white line-clamp-2">
                        {product.name}
                      </p>
                      <div className="mt-1 flex items-baseline gap-1.5">
                        {product.price > 0 ? (
                          <span className="text-xs font-semibold text-white">
                            от {formatPrice(product.price)}
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-white">
                            Цена по запросу
                          </span>
                        )}
                        {product.oldPrice ? (
                          <span className="text-[11px] text-white/60 line-through">
                            {formatPrice(product.oldPrice)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <Button asChild variant="ghost">
              <Link href="/discounts">
                Смотреть все скидки
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Преимущества */}
      <section className="border-y border-border/60 bg-secondary/40">
        <div className="mx-auto grid w-full max-w-7xl gap-5 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {ADVANTAGES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-card p-5 shadow-card"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-primary">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-serif text-xl font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Коллекции фабрик */}
      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
          Коллекции
        </h2>
        {FACTORIES.map((factory) => {
          const factoryCollections = COLLECTIONS.filter(
            (c) => c.factory === factory.slug
          );
          return (
            <div key={factory.slug} className="mt-10">
              <div className="flex items-end justify-between gap-4">
                <h3 className="font-serif text-2xl font-semibold">
                  {factory.name}
                </h3>
                <Link
                  href={`/catalog?factory=${factory.slug}`}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Все двери фабрики
                </Link>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-4">
                {factoryCollections.map((collection) => (
                  <Link
                    key={`${collection.factory}-${collection.name}`}
                    href={`/catalog?factory=${collection.factory}&collection=${encodeURIComponent(collection.name)}`}
                    className="group relative overflow-hidden rounded-lg shadow-card transition-shadow hover:shadow-card-hover"
                  >
                    <div className="relative aspect-[3/4]">
                      <Image
                        src={collection.image}
                        alt={`Коллекция ${collection.name}`}
                        fill
                        sizes="(max-width: 1024px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                      <p className="font-serif text-xl font-semibold">
                        {collection.name}
                      </p>
                      <p className="text-xs text-white/85">
                        {collection.description}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      {/* CTA */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-4 sm:px-6">
        <div className="flex flex-col items-center gap-4 rounded-xl bg-primary px-6 py-6 text-center text-primary-foreground">
          <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
            Не определились с выбором?
          </h2>
          <p className="max-w-xl text-primary-foreground/85">
            Вызовите замерщика бесплатно — подберём дверь под ваш проём,
            покажем образцы отделки и сразу посчитаем итог со установкой.
          </p>
          <Button asChild size="lg" variant="secondary">
            <Link href="/measure">Записаться на замер</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
