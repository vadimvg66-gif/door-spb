"use client";

import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/doors/types";

export function ProductGallery({ product }: { product: Product }) {
  const [active, setActive] = useState(0);
  const images = product.images.length > 0 ? product.images : [];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[3/4] overflow-hidden rounded-xl border border-border bg-muted shadow-card">
        {images[active] ? (
          <Image
            src={images[active]}
            alt={`Дверь ${product.name} — фото ${active + 1}`}
            fill
            priority
            sizes="(max-width: 1024px) 92vw, 45vw"
            className="object-cover"
          />
        ) : null}
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((src, index) => (
            <button
              key={src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Фото ${index + 1}`}
              aria-pressed={index === active}
              className={cn(
                "relative aspect-[3/4] overflow-hidden rounded-lg border bg-muted transition-shadow",
                index === active
                  ? "border-primary shadow-card"
                  : "border-border hover:shadow-card"
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="20vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
