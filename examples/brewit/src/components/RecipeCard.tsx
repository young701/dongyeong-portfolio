import Link from "next/link";
import type { Recipe } from "@/lib/types";
import { BrewMethodIcon } from "./BrewMethodIcon";

/** 목록은 원두·방식·핵심 수치만 훑고, 맛 차트는 상세 화면에서 본다. */
export function RecipeCard({ r, featured = false }: { r: Recipe; featured?: boolean }) {
  return (
    <Link
      href={`/recipe/${r.id}`}
      className={`recipe-row pressable group flex items-center gap-4 border-b border-hair ${
        featured ? "py-6 first:pt-4" : "py-5"
      }`}
    >
      <BrewMethodIcon method={r.method} className="h-9 w-9 shrink-0 text-mute" />
      <div className="min-w-0 flex-1">
        <div className={`${featured ? "text-[17px]" : "text-[15px]"} font-semibold leading-[1.35] tracking-[-.35px] text-ink`}>
          {r.title}
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[12.5px] text-mute">
          <span className="text-accent">{r.method}</span>
          <span>·</span>
          <span className="truncate">{r.bean ?? r.roaster ?? r.author}</span>
        </div>
        <div className="tnum mt-2 flex gap-3 text-[12px] text-body">
          <span>원두 {r.dose}g</span>
          <span>물 {r.water}g</span>
          <span>{r.temp}°C</span>
        </div>
      </div>
      <span className="tnum shrink-0 self-start pt-0.5 text-[13px] font-semibold text-ink">1:{(r.water / r.dose).toFixed(1)}</span>
    </Link>
  );
}
