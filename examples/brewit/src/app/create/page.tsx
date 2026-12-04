import { PageHeader } from "@/components/PageHeader";
import { dbReady, getRecipe } from "@/lib/recipes";
import { CreateRecipeForm } from "./CreateRecipeForm";

export default async function CreatePage({ searchParams }: { searchParams: Promise<{ edit?: string; copy?: string }> }) {
  const { edit = "", copy = "" } = await searchParams;
  const sourceRecipe = copy && !copy.startsWith("local-") ? await getRecipe(copy) : null;
  return (
    <>
      <PageHeader title={edit ? "레시피 수정" : copy ? "레시피 복사" : "레시피 기록"} sub="나만의 순서와 물량으로 한 잔을 설계하세요." back="/saved" />
      <CreateRecipeForm cloudEnabled={dbReady()} sourceRecipe={sourceRecipe} editId={edit} copyId={copy} />
    </>
  );
}
