import { notFound } from "next/navigation";
import { getRecipe } from "@/lib/recipes";
import { RecipeDetail } from "@/components/RecipeDetail";
import { LocalRecipeDetail } from "./LocalRecipeDetail";

export default async function RecipePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id.startsWith("local-")) return <LocalRecipeDetail id={id} />;
  const recipe = await getRecipe(id);
  if (!recipe) notFound();
  return <RecipeDetail recipe={recipe} />;
}
