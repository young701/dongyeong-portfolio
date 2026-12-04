"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getOwnedRecipes, getSavedRecipes } from "@/lib/browser-storage";
import { getBrewHistory } from "@/lib/brew-history";
import type { Recipe } from "@/lib/types";
import { RecipeDetail } from "@/components/RecipeDetail";

export function LocalRecipeDetail({ id }: { id: string }) {
  const [recipe, setRecipe] = useState<Recipe | null | undefined>(undefined);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setRecipe([...getOwnedRecipes(), ...getSavedRecipes(), ...getBrewHistory().map((item) => item.recipe)].find((item) => item.id === id) ?? null));
    return () => cancelAnimationFrame(frame);
  }, [id]);
  if (recipe === undefined) return <p className="p-6" role="status">레시피를 불러오는 중…</p>;
  if (!recipe) return <section className="p-6"><h1>이 기기에서 레시피를 찾지 못했어요.</h1><Link href="/saved" className="text-accent">보관함으로</Link></section>;
  return <RecipeDetail recipe={recipe} />;
}
