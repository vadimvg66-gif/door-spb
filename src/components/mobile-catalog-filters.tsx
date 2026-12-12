"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { CatalogFilters, type Counts, type FilterValues } from "@/components/catalog-filters";
import type { CatalogFilterState } from "@/lib/doors/filters";

export function MobileCatalogFilters({
  state,
  counts,
  filteredCount,
  values,
}: {
  state: CatalogFilterState;
  counts: Counts;
  filteredCount: number;
  values: FilterValues;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden">
          <SlidersHorizontal className="h-4 w-4" />
          Фильтры
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-85 overflow-y-auto sm:max-w-85">
        <SheetHeader>
          <SheetTitle>Подбор дверей</SheetTitle>
        </SheetHeader>
        <div className="mt-4">
          <CatalogFilters
            state={state}
            counts={counts}
            productCount={filteredCount}
            values={values}
            onApplied={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
