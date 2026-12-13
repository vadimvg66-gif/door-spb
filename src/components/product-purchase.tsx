"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Ruler, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCart } from "@/lib/cart/cart-context";
import { formatPrice, priceForSize } from "@/lib/doors/data";
import type { Product, Size } from "@/lib/doors/types";
import { cn } from "@/lib/utils";

export function ProductPurchase({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [color, setColor] = useState(product.colors[0] ?? "");
  const [side, setSide] = useState<"Левое" | "Правое">("Левое");
  const [sizeValue, setSizeValue] = useState(() => {
    const min = [...product.sizes].sort((a, b) => a.price - b.price)[0];
    return min ? `${min.width}x${min.height}` : "";
  });
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(timer);
  }, [added]);

  const size: Size | undefined = product.sizes.find(
    (s) => `${s.width}x${s.height}` === sizeValue
  );
  const currentPrice = size
    ? priceForSize(product, size.width, size.height)
    : product.price;

  const addToCart = () => {
    if (!size) return;
    addItem({
      key: `${product.id}-${color}-${size.width}x${size.height}-${side}`,
      productId: product.id,
      product: {
        name: product.name,
        factory: product.factory,
        collection: product.collection,
        image: product.images[0] ?? "",
      },
      color,
      size: { width: size.width, height: size.height },
      basePrice: currentPrice,
      opening: side,
      accessories: [],
      services: [],
    });
    setAdded(true);
  };

  return (
    <div className="space-y-6">
      {/* Варианты отделки */}
      <div className="space-y-2.5">
        <p className="text-sm font-semibold">Отделка</p>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              aria-pressed={c === color}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-colors",
                c === color
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/50"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Размер и сторона открывания */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2.5">
          <label htmlFor="product-size" className="text-sm font-semibold">
            Размер полотна
          </label>
          <Select value={sizeValue} onValueChange={setSizeValue}>
            <SelectTrigger id="product-size" aria-label="Размер полотна">
              <SelectValue placeholder="Выберите размер" />
            </SelectTrigger>
            <SelectContent>
              {[...product.sizes]
                .sort((a, b) => a.price - b.price)
                .map((s) => (
                  <SelectItem key={`${s.width}x${s.height}`} value={`${s.width}x${s.height}`}>
                    {s.width} × {s.height} мм — {formatPrice(s.price)}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2.5">
          <p className="text-sm font-semibold">Сторона открывания</p>
          <div className="flex gap-2">
            {(["Левое", "Правое"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSide(s)}
                aria-pressed={side === s}
                className={cn(
                  "flex-1 rounded-md border px-4 py-2 text-sm transition-colors",
                  side === s
                    ? "border-primary bg-secondary text-secondary-foreground"
                    : "border-border bg-card hover:border-primary/50"
                )}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Цена и кнопки */}
      <div className="rounded-xl border border-border bg-secondary/40 p-5 shadow-card">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          {product.price > 0 ? (
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-3xl font-semibold">
                {formatPrice(currentPrice)}
              </span>
              {product.oldPrice && currentPrice === product.price ? (
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(product.oldPrice)}
                </span>
              ) : null}
            </div>
          ) : (
            <span className="font-serif text-3xl font-semibold text-primary">
              Цена по запросу
            </span>
          )}
          {product.price > 0 && currentPrice > product.price && (
            <span className="text-sm text-muted-foreground">
              от {formatPrice(product.price)} за минимальный размер
            </span>
          )}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          {product.price > 0 ? (
            <Button size="lg" onClick={addToCart} className="min-w-44">
              {added ? (
                <>
                  <Check className="h-4 w-4" />
                  В корзине
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  В корзину
                </>
              )}
            </Button>
          ) : null}
          <Button asChild size="lg" variant={product.price > 0 ? "outline" : "default"}>
            <Link href={`/measure?product=${product.slug}`}>
              <Ruler className="h-4 w-4" />
              Заказать расчёт
            </Link>
          </Button>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {product.price > 0
            ? "Комплектующие и услуги (доставка, установка) можно добавить в корзине — итог пересчитается автоматически."
            : "Двери «Аэлита» изготавливаются под заказ. Оставьте заявку — менеджер рассчитает стоимость с учётом размера, отделки и установки."}
        </p>
      </div>
    </div>
  );
}
