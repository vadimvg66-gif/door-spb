"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
export function SizeSelect({
  widthSteps,
  heightSteps,
}: {
  widthSteps: number[];
  heightSteps: number[];
}) {
  const router = useRouter();

  const go = (param: string, value: string) => {
    router.push(`/catalog?${param}=${value}`);
  };

  return (
    <div className="grid gap-2">
      <Select onValueChange={(v) => go("width", v)}>
        <SelectTrigger aria-label="Ширина полотна">
          <SelectValue placeholder="Ширина полотна" />
        </SelectTrigger>
        <SelectContent>
          {widthSteps.map((w) => (
            <SelectItem key={w} value={String(w)}>
              {w} мм
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select onValueChange={(v) => go("height", v)}>
        <SelectTrigger aria-label="Высота полотна">
          <SelectValue placeholder="Высота полотна" />
        </SelectTrigger>
        <SelectContent>
          {heightSteps.map((h) => (
            <SelectItem key={h} value={String(h)}>
              {h} мм
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
