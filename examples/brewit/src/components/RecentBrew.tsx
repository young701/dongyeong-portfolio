"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getBrewHistory, type BrewRecord } from "@/lib/brew-history";
export function RecentBrew() {
  const [recent, setRecent] = useState<BrewRecord | null>(null);
  useEffect(() => { const frame = requestAnimationFrame(() => setRecent(getBrewHistory()[0] ?? null)); return () => cancelAnimationFrame(frame); }, []);
  if (!recent) return null;
  return <Link href={`/recipe/${recent.recipe.id}`} className="pressable mt-4 flex items-center justify-between gap-3 rounded-2xl border border-hair px-4 py-3"><div className="min-w-0"><span className="text-[12px] text-mute">최근 내려본 레시피</span><p className="truncate text-[14px] font-semibold">{recent.recipe.title}</p></div><span className="shrink-0 text-[13px] text-accent">다시 내리기 ↗</span></Link>;
}
