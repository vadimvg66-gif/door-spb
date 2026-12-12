"use client";

import { useState } from "react";
import { Loader2, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitMeasureRequest } from "@/app/actions";

export function MeasureForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setPending(true);
    setError(null);
    const result = await submitMeasureRequest(formData);
    setPending(false);
    if (result.ok) {
      setSuccess(true);
    } else {
      setError(
        result.error ??
          "Не удалось отправить заявку. Попробуйте ещё раз или позвоните: 8 (800) 000-00-00."
      );
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-10 text-center shadow-card">
        <CheckCircle2 className="h-12 w-12 text-primary" />
        <h2 className="font-serif text-2xl font-semibold">Заявка отправлена</h2>
        <p className="max-w-md text-muted-foreground">
          Замерщик перезвонит в течение рабочего дня, чтобы согласовать
          удобное время. Если вопрос срочный — позвоните: 8 (800) 000-00-00.
        </p>
        <Button asChild className="mt-2">
          <Link href="/catalog">Выбрать дверь в каталоге</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="measure-name">
          Имя <span className="text-destructive">*</span>
        </Label>
        <Input
          id="measure-name"
          name="name"
          required
          placeholder="Как к вам обращаться"
          autoComplete="name"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="measure-phone">
          Телефон <span className="text-destructive">*</span>
        </Label>
        <Input
          id="measure-phone"
          name="phone"
          type="tel"
          required
          placeholder="+7 (___) ___-__-__"
          autoComplete="tel"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="measure-address">Адрес замера</Label>
        <Input
          id="measure-address"
          name="address"
          placeholder="Город, улица, дом, квартира"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="measure-openings">Количество проёмов</Label>
          <Input
            id="measure-openings"
            name="openings"
            type="number"
            min={1}
            placeholder="Например, 3"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="measure-date">Удобная дата</Label>
          <Input
            id="measure-date"
            name="date"
            type="date"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="measure-comment">Комментарий</Label>
        <Textarea
          id="measure-comment"
          name="comment"
          rows={3}
          placeholder="Особенности проёмов, пожелания по времени, вопросы"
        />
      </div>

      {error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending && <Loader2 className="h-4 w-4 animate-spin" />}
        Заказать замер
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        Нажимая кнопку, вы соглашаетесь на обработку персональных данных.
      </p>
    </form>
  );
}
