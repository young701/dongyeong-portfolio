import { PageHeader } from "@/components/PageHeader";
import { SavedRecipes } from "./SavedRecipes";

export default function SavedPage() {
  return (
    <>
      <PageHeader title="나의 커피 서랍" sub="Starred, 내 레시피, 그리고 내려본 기록" />
      <SavedRecipes />
    </>
  );
}
