"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { submitOrder } from "@/app/actions";
import { formatPrice } from "@/lib/doors/data";
import type { CartItem, CartTotals } from "@/lib/doors/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartItem[];
  totals: CartTotals;
  onSuccess: () => void;
};

export function CheckoutDialog({
  open,
  onOpenChange,
  items,
  totals,
  onSuccess,
}: Props) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setPending(true);
    setError(null);
    const result = await submitOrder(formData, items, totals);
    setPending(false);
    if (result.ok) {
      onSuccess();
    } else {
      setError(result.error ?? "Не удалось отправить заказ. Попробуйте ещё раз или позвоните нам: 8 (800) 000-00-00.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Оформление заказа</DialogTitle>
          <DialogDescription>
            В заказе {items.length}{" "}
            {items.length === 1 ? "позиция" : items.length < 5 ? "позиции" : "позиций"} на{" "}
            {formatPrice(totals.total)}. Менеджер перезвонит для подтверждения.
          </DialogDescription>
        </DialogHeader>

        <form action={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="order-name">Ваше имя</Label>
            <Input
              id="order-name"
              name="name"
              required
              placeholder="Как к вам обращаться"
              autoComplete="name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="order-phone">Телефон</Label>
            <Input
              id="order-phone"
              name="phone"
              type="tel"
              required
              placeholder="+7 (___) ___-__-__"
              autoComplete="tel"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="order-address">Адрес доставки</Label>
            <Input
              id="order-address"
              name="address"
              placeholder="Город, улица, дом, квартира"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="order-comment">Комментарий</Label>
            <Textarea
              id="order-comment"
              name="comment"
              rows={3}
              placeholder="Удобное время звонка, вопросы по установке"
            />
          </div>

          {error && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={pending}
            >
              Назад
            </Button>
            <Button type="submit" disabled={pending}>
              {pending && <Loader2 className="h-4 w-4 animate-spin" />}
              Отправить заказ
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
