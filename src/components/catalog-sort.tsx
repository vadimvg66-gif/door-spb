"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2 } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SORT_OPTIONS, buildCatalogQuery, type CatalogFilterState } from "@/lib/doors/filters";

export function CatalogSort({ state }: { state: CatalogFilterState }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (sort: string) => {
    const query = buildCatalogQuery(state, { sort: sort as CatalogFilterState["sort"], page: 1 });
    startTransition(() => {
      router.push(query ? `/catalog?${query}` : "/catalog");
    });
  };

  return (
    <div className="relative flex items-center gap-2">
      {pending && (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      )}
      <span className="hidden text-sm text-muted-foreground sm:inline">
        Сортировка:
      </span>
      <Select value={state.sort} onValueChange={change}>
        <SelectTrigger className="w-[220px]" aria-label="Сортировка">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
