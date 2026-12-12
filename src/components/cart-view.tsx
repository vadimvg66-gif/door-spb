"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Ruler,
  ShoppingBasket,
  Trash2,
  Truck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { CheckoutDialog } from "@/components/checkout-dialog";
import { useCart } from "@/lib/cart/cart-context";
import {
  ACCESSORIES,
  PRODUCTS,
  SERVICES,
  formatPrice,
  getFactory,
} from "@/lib/doors/data";
import type { CartItem, CartTotals } from "@/lib/doors/types";
import { cn } from "@/lib/utils";

const ACCESSORY_GROUPS = [...new Set(ACCESSORIES.map((a) => a.category))];
const DELIVERY_SERVICE_ID = "srv-delivery";

function computeTotals(items: CartItem[]): CartTotals {
  let doors = 0;
  let accessories = 0;
  let services = 0;
  let delivery = 0;
  for (const item of items) {
    doors += item.basePrice;
    for (const a of item.accessories) accessories += a.price;
    for (const s of item.services) {
      if (s.unit === "заказ") delivery += s.price;
      else services += s.price;
    }
  }
  return {
    doors,
    accessories,
    services,
    delivery,
    total: doors + accessories + services + delivery,
  };
}

export function CartView() {
  const { items, removeItem, toggleAccessory, toggleService, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => setMounted(true), []);

  const totals = useMemo(() => computeTotals(items), [items]);
  const hasDelivery = items.some((i) =>
    i.services.some((s) => s.id === DELIVERY_SERVICE_ID)
  );

  const orderDelivery = () => {
    if (hasDelivery || items.length === 0) return;
    toggleService(items[0].key, DELIVERY_SERVICE_ID);
  };

  const handleOrderSuccess = () => {
    setCheckoutOpen(false);
    setSent(true);
    clear();
  };

  if (!mounted) {
    return (
      <div className="mx-auto w-full max-w-7xl animate-pulse px-4 py-10 sm:px-6">
        <div className="h-8 w-40 rounded bg-muted" />
        <div className="mt-6 h-40 rounded-xl bg-muted" />
      </div>
    );
  }

  if (sent) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-10 text-center shadow-card">
          <CheckCircle2 className="h-12 w-12 text-primary" />
          <h1 className="font-serif text-3xl font-semibold">Заказ отправлен</h1>
          <p className="max-w-md text-muted-foreground">
            Менеджер сверит наличие, уточнит размеры и перезвонит в течение
            рабочего дня. Если вопрос срочный — позвоните нам: 8 (800) 000-00-00.
          </p>
          <Button asChild className="mt-2">
            <Link href="/catalog">Вернуться в каталог</Link>
          </Button>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center gap-4 rounded-xl border border-border bg-card p-10 text-center shadow-card">
          <ShoppingBasket className="h-12 w-12 text-muted-foreground" />
          <h1 className="font-serif text-3xl font-semibold">Корзина пуста</h1>
          <p className="max-w-md text-muted-foreground">
            Выберите дверь в каталоге — комплектующие и услуги можно будет
            добавить здесь.
          </p>
          <Button asChild className="mt-2">
            <Link href="/catalog">Перейти в каталог</Link>
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Корзина</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Комплектующие и услуги добавляются к каждой двери, итог пересчитывается
        автоматически.
      </p>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        {/* Позиции */}
        <div className="space-y-5">
          {items.map((item, itemIndex) => {
            const product = PRODUCTS.find((p) => p.id === item.productId);
            const factory = product ? getFactory(product.factory) : undefined;
            const accSum = item.accessories.reduce((sum, a) => sum + a.price, 0);
            const srvSum = item.services.reduce((sum, s) => sum + s.price, 0);
            const itemTotal = item.basePrice + accSum + srvSum;

            return (
              <article
                key={item.key}
                className="rounded-xl border border-border bg-card p-4 shadow-card sm:p-5"
              >
                <div className="flex gap-4">
                  {product ? (
                    <div className="relative h-28 w-21 shrink-0 overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={product.images[0]}
                        alt={`Дверь ${product.name}`}
                        fill
                        sizes="100px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-28 w-21 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                      <ShoppingBasket className="h-6 w-6" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-wider text-muted-foreground">
                          {factory?.name ?? "Фабрика"}
                          {product ? ` · коллекция ${product.collection}` : ""}
                        </p>
                        <h2 className="font-serif text-xl font-semibold">
                          {product?.name ?? "Позиция каталога"}
                        </h2>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          {item.color} · {item.size.width} × {item.size.height}{" "}
                          мм · открывание {item.opening.toLowerCase()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.key)}
                        aria-label="Убрать из корзины"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                      <span>
                        Полотно:{" "}
                        <span className="font-medium">
                          {formatPrice(item.basePrice)}
                        </span>
                      </span>
                      {accSum > 0 && (
                        <span>
                          Комплектующие:{" "}
                          <span className="font-medium">
                            {formatPrice(accSum)}
                          </span>
                        </span>
                      )}
                      {srvSum > 0 && (
                        <span>
                          Услуги:{" "}
                          <span className="font-medium">{formatPrice(srvSum)}</span>
                        </span>
                      )}
                      <span className="font-semibold">
                        Итого: {formatPrice(itemTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                <Separator className="my-4" />

                {/* Комплектующие */}
                <p className="text-sm font-semibold">Комплектующие</p>
                <div className="mt-2 space-y-3">
                  {ACCESSORY_GROUPS.map((group) => (
                    <div key={group}>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">
                        {group}
                      </p>
                      <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                        {ACCESSORIES.filter((a) => a.category === group).map(
                          (acc) => {
                            const checked = item.accessories.some(
                              (a) => a.id === acc.id
                            );
                            return (
                              <div key={acc.id} className="flex items-start gap-2.5">
                                <Checkbox
                                  id={`acc-${itemIndex}-${acc.id}`}
                                  checked={checked}
                                  onCheckedChange={() =>
                                    toggleAccessory(item.key, acc.id)
                                  }
                                  className="mt-0.5"
                                />
                                <Label
                                  htmlFor={`acc-${itemIndex}-${acc.id}`}
                                  className="flex-1 cursor-pointer text-sm font-normal leading-snug"
                                >
                                  {acc.name}
                                  {acc.required ? (
                                    <Badge
                                      variant="secondary"
                                      className="ml-1.5 align-middle"
                                    >
                                      Рекомендуем
                                    </Badge>
                                  ) : null}
                                  <span className="ml-1 whitespace-nowrap text-muted-foreground">
                                    · {formatPrice(acc.price)}
                                  </span>
                                </Label>
                              </div>
                            );
                          }
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Услуги */}
                <p className="mt-4 text-sm font-semibold">Услуги</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {SERVICES.map((srv) => {
                    const checked = item.services.some((s) => s.id === srv.id);
                    return (
                      <div key={srv.id} className="flex items-start gap-2.5">
                        <Checkbox
                          id={`srv-${itemIndex}-${srv.id}`}
                          checked={checked}
                          onCheckedChange={() => toggleService(item.key, srv.id)}
                          className="mt-0.5"
                        />
                        <Label
                          htmlFor={`srv-${itemIndex}-${srv.id}`}
                          className="flex-1 cursor-pointer text-sm font-normal leading-snug"
                        >
                          {srv.name}
                          <span className="ml-1 whitespace-nowrap text-muted-foreground">
                            · {formatPrice(srv.price)} / {srv.unit}
                          </span>
                          <span className="block text-xs text-muted-foreground">
                            {srv.description}
                          </span>
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>

        {/* Итог заказа */}
        <aside className="rounded-xl border border-border bg-card p-5 shadow-card lg:sticky lg:top-28">
          <h2 className="font-serif text-xl font-semibold">Ваш заказ</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Двери</dt>
              <dd>{formatPrice(totals.doors)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Комплектующие</dt>
              <dd>{formatPrice(totals.accessories)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-muted-foreground">Услуги</dt>
              <dd>{formatPrice(totals.services)}</dd>
            </div>
            {totals.delivery > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Доставка</dt>
                <dd>{formatPrice(totals.delivery)}</dd>
              </div>
            )}
          </dl>
          <Separator className="my-4" />
          <div className="flex items-baseline justify-between">
            <span className="font-semibold">Итого</span>
            <span className="font-serif text-2xl font-semibold">
              {formatPrice(totals.total)}
            </span>
          </div>

          <div className="mt-5 space-y-2.5">
            <Button
              className="w-full"
              onClick={() => setCheckoutOpen(true)}
            >
              Оформить заказ
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/measure">
                <Ruler className="h-4 w-4" />
                Заказать замер
              </Link>
            </Button>
            <Button
              variant="outline"
              className={cn("w-full", hasDelivery && "pointer-events-none opacity-70")}
              onClick={orderDelivery}
              disabled={hasDelivery}
            >
              <Truck className="h-4 w-4" />
              {hasDelivery ? "Доставка добавлена" : "Заказать доставку"}
            </Button>
          </div>
        </aside>
      </div>

      <CheckoutDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        items={items}
        totals={totals}
        onSuccess={handleOrderSuccess}
      />
    </main>
  );
}
