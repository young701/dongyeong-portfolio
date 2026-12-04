import { listRecipes } from "@/lib/recipes";
import { METHODS } from "@/lib/types";
import { RecipeCard } from "@/components/RecipeCard";
import { PageHeader } from "@/components/PageHeader";
export default async function RecipesPage({ searchParams }: { searchParams: Promise<{ q?: string; m?: string; sort?: string }> }) {
  const { q = "", m = "전체", sort = "recent" } = await searchParams;
  const list = [...await listRecipes({ q, method: m })];
  list.sort((a,b) => sort === "name" ? a.title.localeCompare(b.title,"ko") : sort === "ratio" ? a.water/a.dose-b.water/b.dose : b.createdAt.localeCompare(a.createdAt));
  return <><PageHeader title="레시피 라이브러리" sub="도구와 취향에 맞는 한 잔을 찾아보세요." back="/" /><section className="px-[var(--pad)]"><form className="grid grid-cols-2 gap-3"><input name="q" defaultValue={q} className="field col-span-2" placeholder="레시피, 원두, 로스터리" aria-label="레시피 검색" /><select className="field" name="m" defaultValue={m} aria-label="추출 도구"><option>전체</option>{METHODS.map((method)=><option key={method}>{method}</option>)}</select><select className="field" name="sort" defaultValue={sort} aria-label="정렬"><option value="recent">최근 등록순</option><option value="name">이름순</option><option value="ratio">물 비율 낮은 순</option></select><button className="button-primary col-span-2">조건 적용</button></form><p className="mt-6 text-[13px] text-mute">{list.length}개 레시피</p>{list.map((recipe)=><RecipeCard key={recipe.id} r={recipe}/>)}{!list.length && <p className="py-10 text-center">조건에 맞는 레시피가 없어요.</p>}</section></>;
}
