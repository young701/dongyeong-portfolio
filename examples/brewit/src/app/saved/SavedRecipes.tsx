"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { BREWIT_STORAGE_EVENT, getSavedRecipes, getOwnedRecipes, deleteOwnedRecipe, saveOwnedRecipe, saveRecipe } from "@/lib/browser-storage";
import { getBrewHistory, type BrewRecord } from "@/lib/brew-history";
import type { Recipe } from "@/lib/types";
import { RecipeCard } from "@/components/RecipeCard";
import { SaveRecipeButton } from "@/components/SaveRecipeButton";
import { formatBrewClock } from "@/lib/brew-timeline";
export function SavedRecipes() {
    const [local, setLocal] = useState<Recipe[] | null>(null);
    const [owned, setOwned] = useState<Recipe[]>([]);
    const [remote, setRemote] = useState<Recipe[]>([]);
    const [history, setHistory] = useState<BrewRecord[]>([]);
    const [tab, setTab] = useState("starred");
    const [query, setQuery] = useState("");
    const [sort, setSort] = useState("recent");
    const [message, setMessage] = useState("");
    const [removed, setRemoved] = useState<{
        recipe: Recipe;
        starred: boolean;
    } | null>(null);
    useEffect(() => {
        const sync = () => { setLocal(getSavedRecipes()); setOwned(getOwnedRecipes()); setHistory(getBrewHistory()); };
        const frame = requestAnimationFrame(sync);
        let active = true;
        void Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.")).then(async (response) => {
            if (response.status === 401 || response.status === 503)
                return;
            if (!response.ok)
                throw new Error();
            const payload = await response.json() as {
                recipes?: Recipe[];
            };
            if (active) {
                setRemote(payload.recipes ?? []);
                (payload.recipes ?? []).forEach(saveRecipe);
            }
        }).catch(() => { if (active)
            setMessage("계정의 Star를 불러오지 못했어요. 이 기기의 기록을 표시합니다."); });
        window.addEventListener("storage", sync);
        window.addEventListener(BREWIT_STORAGE_EVENT, sync);
        window.addEventListener("brewit:history", sync);
        return () => { active = false; cancelAnimationFrame(frame); window.removeEventListener("storage", sync); window.removeEventListener(BREWIT_STORAGE_EVENT, sync); window.removeEventListener("brewit:history", sync); };
    }, []);
    if (!local)
        return <p className="p-6" role="status">보관함을 불러오는 중…</p>;
    // Remote copies are cached above. The local Star state is authoritative for optimistic toggles.
    const starred = local.map((recipe) => remote.find((item) => item.id === recipe.id) ?? recipe);
    const recipes = (tab === "owned" ? owned : starred).filter((recipe) => [recipe.title, recipe.method, recipe.bean, recipe.author].join(" ").toLowerCase().includes(query.toLowerCase())).sort((a, b) => sort === "name" ? a.title.localeCompare(b.title, "ko") : b.createdAt.localeCompare(a.createdAt));
    function remove(recipe: Recipe) {
        const wasStarred = local!.some((item) => item.id === recipe.id);
        if (!window.confirm("내 레시피 원본을 이 기기에서 삭제할까요? 기존 추출 기록은 남습니다."))
            return;
        if (!deleteOwnedRecipe(recipe.id)) {
            setMessage("삭제하지 못했어요. 저장 공간을 확인해 주세요.");
            return;
        }
        setRemoved({ recipe, starred: wasStarred });
        setMessage("이 기기의 원본을 삭제했습니다.");
    }
    return <section className="px-[var(--pad)]">
    <div className="segmented" aria-label="보관함 분류">{[["starred", "Starred"], ["owned", "내 레시피"], ["history", "추출 기록"]].map(([key, label]) => <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>{label}</button>)}</div>
    <p className="mt-3 text-[12px] text-mute">{tab === "starred" ? "별표를 해제해도 내 레시피 원본은 남아요." : tab === "owned" ? "직접 만든 레시피 · 이 기기의 원본" : "최근 100개의 추출 · 이 기기에 저장"}</p>
    {tab === "history" ? <div className="mt-5">{history.length === 0 ? <Empty text="아직 추출 기록이 없어요."/> : history.map((record) => <article key={record.id} className="border-b border-hair py-5">
      <Link className="text-[16px] font-semibold" href={`/recipe/${record.recipe.id}`}>{record.recipe.title}</Link><p className="tnum mt-2 text-[13px] text-mute">{new Date(record.finishedAt).toLocaleDateString("ko-KR")} · {formatBrewClock(record.elapsedSeconds)} · 목표 {record.recipe.water}g</p>{record.note && <p className="mt-3 whitespace-pre-wrap text-[14px] text-body">{record.note}</p>}
    </article>)}</div> : <>
      <div className="mt-5 flex gap-2"><input className="field min-w-0 flex-1" aria-label="보관함 검색" placeholder="레시피, 원두 검색" value={query} onChange={(event) => setQuery(event.target.value)}/><select className="field !w-auto" aria-label="정렬" value={sort} onChange={(event) => setSort(event.target.value)}><option value="recent">최근 작성순</option><option value="name">이름순</option></select></div>
      <p className="mt-4 text-[12px] text-mute">{recipes.length}개</p>
      {recipes.length === 0 ? <Empty text={query ? "검색 결과가 없어요." : tab === "owned" ? "첫 레시피를 기록해 보세요." : "다시 내려볼 레시피에 Star를 남겨보세요."}/> : recipes.map((recipe) => <article key={recipe.id} className="pb-4">
        <RecipeCard r={recipe}/>
        <div className="flex flex-wrap items-center gap-3">
          <SaveRecipeButton recipe={recipe}/>
          {tab === "owned" && <><Link className="mt-5 min-h-11 py-3 text-[13px] text-accent" href={`/create?edit=${recipe.id}`}>수정</Link><button className="mt-5 min-h-11 text-[13px] text-mute" onClick={() => remove(recipe)}>원본 삭제</button></>}
          <Link className="mt-5 min-h-11 py-3 text-[13px] text-mute" href={`/create?copy=${recipe.id}`}>복사</Link>
        </div>
      </article>)}
    </>}
    {message && <div className="toast" role="status"><span>{message}</span>{removed && <button onClick={() => { if (saveOwnedRecipe(removed.recipe) && (!removed.starred || saveRecipe(removed.recipe))) {
        setRemoved(null);
        setMessage("원본을 복원했습니다.");
    } }}>실행 취소</button>}<button aria-label="알림 닫기" onClick={() => { setMessage(""); setRemoved(null); }}>닫기</button></div>}
  </section>;
}
function Empty({ text }: {
    text: string;
}) { return <div className="py-12 text-center"><p className="text-body">{text}</p><div className="mt-5 flex justify-center gap-3"><Link href="/" className="button-secondary">레시피 둘러보기</Link><Link href="/create" className="button-primary">직접 기록</Link></div></div>; }
