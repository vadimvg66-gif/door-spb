import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Ruler, Truck, Wrench, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export const metadata: Metadata = {
  title: "Услуги — ДВЕРИ СПб",
  description:
    "Замер, доставка, установка и гарантия на межкомнатные двери «Браво» и «Аэлита» в Санкт-Петербурге.",
};

const SERVICES = [
  {
    icon: Ruler,
    title: "Бесплатный замер",
    text: "Выезжаем в удобное время, замеряем проёмы и сразу рассчитываем стоимость дверей и работ.",
    cta: { href: "/measure", label: "Заказать замер" },
  },
  {
    icon: Truck,
    title: "Доставка",
    text: "Доставляем двери по городу и области. Подъём на этаж включён в стоимость.",
    cta: { href: "/catalog", label: "Выбрать дверь" },
  },
  {
    icon: Wrench,
    title: "Установка под ключ",
    text: "Монтаж полотна, короба, наличников и фурнитуры. Устанавливаем за один день, вывозим упаковку.",
    cta: { href: "/measure", label: "Заказать расчёт" },
  },
  {
    icon: ShieldCheck,
    title: "Гарантия",
    text: "Официальная гарантия фабрик до 3 лет на полотна и фурнитуру. Сервисное обслуживание после установки.",
    cta: { href: "/factories", label: "О фабриках" },
  },
];

export default function ServicesPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="max-w-2xl">
        <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
          Полный цикл работ
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold sm:text-5xl">
          Услуги
        </h1>
        <p className="mt-3 text-muted-foreground">
          От замера до установки — берём на себя все этапы. Работаем с дверями
          «Браво» и «Аэлита», включая нестандартные проёмы.
        </p>
      </header>

      <Separator className="my-10" />

      <div className="grid gap-5 sm:grid-cols-2">
        {SERVICES.map(({ icon: Icon, title, text, cta }) => (
          <article
            key={title}
            className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-card"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-md bg-secondary text-primary">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="font-serif text-xl font-semibold">{title}</h2>
            <p className="text-sm text-muted-foreground">{text}</p>
            <Button asChild size="sm" variant="outline" className="mt-auto w-fit">
              <Link href={cta.href}>
                {cta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </article>
        ))}
      </div>

      <div className="mt-10 flex flex-col items-center gap-5 rounded-xl bg-primary px-6 py-12 text-center text-primary-foreground">
        <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
          Готовы заказать?
        </h2>
        <p className="max-w-xl text-primary-foreground/85">
          Оставьте заявку на замер — подберём дверь под ваш проём, покажем
          образцы отделки и сразу посчитаем итог со всеми работами.
        </p>
        <Button asChild size="lg" variant="secondary">
          <Link href="/measure">Записаться на замер</Link>
        </Button>
      </div>
    </main>
  );
}
