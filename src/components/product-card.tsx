import Image from "next/image";
import Link from "next/link";
import { formatPrice, getFactory } from "@/lib/doors/data";
import type { Product } from "@/lib/doors/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  disableHoverZoom = false,
}: {
  product: Product;
  disableHoverZoom?: boolean;
}) {
  const factory = getFactory(product.factory);

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group relative flex h-full flex-col rounded-lg border border-border bg-card shadow-card transition-shadow hover:shadow-card-hover"
    >
      {/* Базовое изображение (обрезанное) — скрывается при наведении */}
      <div className="relative aspect-[3/4] overflow-hidden rounded-t-lg bg-muted">
        <Image
          src={product.images[0]}
          alt={`Дверь ${product.name}`}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 15vw"
          className={cn(
            "object-cover transition-opacity duration-200",
            !disableHoverZoom && "group-hover:opacity-0",
          )}
        />
        {product.discountPercent ? (
          <span
            className={cn(
              "absolute left-1.5 top-1.5 z-10 rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground transition-opacity duration-200",
              !disableHoverZoom && "group-hover:opacity-0",
            )}
          >
            −{product.discountPercent}%
          </span>
        ) : null}
      </div>

      {/* Текст — скрывается при наведении */}
      <div
        className={cn(
          "flex flex-1 flex-col gap-0.5 p-2 transition-opacity duration-200",
          !disableHoverZoom && "group-hover:opacity-0",
        )}
      >
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground line-clamp-1">
          {factory?.name}
        </p>
        <h3 className="font-serif text-xs font-semibold leading-tight line-clamp-2">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-1.5 pt-0.5">
          {product.price > 0 ? (
            <span className="text-[11px] font-semibold text-primary">
              от {formatPrice(product.price)}
            </span>
          ) : (
            <span className="text-[11px] font-semibold text-primary">
              Цена по запросу
            </span>
          )}
          {product.oldPrice ? (
            <span className="text-[10px] text-muted-foreground line-through">
              {formatPrice(product.oldPrice)}
            </span>
          ) : null}
        </div>
        <span
          className={
            "mt-auto inline-flex items-center gap-1 pt-1 text-[10px] font-medium " +
            (product.inStock ? "text-green-700" : "text-amber-700")
          }
        >
          <span
            className={
              "h-1.5 w-1.5 rounded-full " +
              (product.inStock ? "bg-green-600" : "bg-amber-500")
            }
          />
          {product.inStock ? "В наличии" : "Под заказ"}
        </span>
      </div>

      {/* Превью при наведении: цельная дверь +70%, без текста */}
      {!disableHoverZoom && (
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 scale-90 opacity-0 transition-all duration-200 group-hover:scale-100 group-hover:opacity-100"
          style={{ width: "250%" }}
        >
          <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-border bg-card shadow-card-hover">
            <Image
              src={product.images[0]}
              alt={`Дверь ${product.name}`}
              fill
              sizes="340px"
              className="object-contain p-1"
            />
          </div>
        </div>
      )}
    </Link>
  );
}
