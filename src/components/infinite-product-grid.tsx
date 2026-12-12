"use client";

import { useEffect, useRef, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/doors/types";

const BATCH = 28;

export function InfiniteProductGrid({ products }: { products: Product[] }) {
  const [visible, setVisible] = useState(BATCH);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setVisible(BATCH);
  }, [products]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisible((v) => Math.min(v + BATCH, products.length));
        }
      },
      { rootMargin: "300px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [products.length]);

  const shown = products.slice(0, visible);
  const hasMore = visible < products.length;

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
        {shown.map((product) => (
          <ProductCard key={product.id} product={product} disableHoverZoom />
        ))}
      </div>

      {hasMore && (
        <div
          ref={sentinelRef}
          className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground"
        >
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground" />
          Загрузка ещё моделей…
        </div>
      )}

      {!hasMore && products.length > BATCH && (
        <p className="py-6 text-center text-xs text-muted-foreground">
          Показаны все {products.length} моделей
        </p>
      )}
    </div>
  );
}
