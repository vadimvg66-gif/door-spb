import type { Metadata } from "next";
import { Ruler } from "lucide-react";
import { MeasureForm } from "@/components/measure-form";

export const metadata: Metadata = {
  title: "Заказать замер — ДВЕРИ СПб",
  description:
    "Бесплатный замер межкомнатных дверей «Браво» и «Аэлита». Оставьте заявку — замерщик перезвонит и согласует удобное время.",
};

export default function MeasurePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Ruler className="h-5 w-5" />
        </span>
        <div>
          <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
            Заказать замер
          </h1>
          <p className="text-sm text-muted-foreground">
            Бесплатно по городу. Замер нужен для точного расчёта размеров и
            стоимости.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-6 shadow-card sm:p-8">
        <MeasureForm />
      </div>
    </main>
  );
}
