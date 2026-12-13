"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DoorOpen, Menu, Phone, Ruler, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartCount } from "@/lib/cart/cart-context";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Главная" },
  { href: "/catalog", label: "Каталог" },
  { href: "/discounts", label: "Скидки" },
  { href: "/factories", label: "Фабрики" },
  { href: "/services", label: "Услуги" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const cartCount = useCartCount();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="hidden sm:block border-b border-border/70 bg-secondary/60 text-sm">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-1.5 sm:px-6">
          <p className="text-muted-foreground">
            Межкомнатные двери от фабрик «Браво» и «Аэлита» — замер и
            доставка по городу
          </p>
          <a
            href="tel:+78000000000"
            className="flex items-center gap-1.5 font-medium text-foreground hover:text-primary"
          >
            <Phone className="h-3.5 w-3.5" />
            8 (800) 000-00-00
          </a>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-primary"
          aria-label="На главную"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <DoorOpen className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-2xl font-semibold tracking-wide">
              ДВЕРИ СПб
            </span>
            <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              интернет-магазин дверей
            </span>
          </span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 md:flex">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-secondary-foreground"
                    : "text-foreground/80 hover:bg-secondary hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href="/measure">
              <Ruler className="h-4 w-4" />
              Заказать замер
            </Link>
          </Button>
          <Button asChild size="sm" variant="ghost" className="relative">
            <Link href="/cart" aria-label="Корзина">
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">
                  {cartCount}
                </span>
              )}
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label="Меню"
          >
            <Link href="/catalog">
              <Menu className="h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
