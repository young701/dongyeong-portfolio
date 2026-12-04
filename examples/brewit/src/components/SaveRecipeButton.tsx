"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Recipe } from "@/lib/types";
import { BROWSER_STORAGE_KEYS, BREWIT_STORAGE_EVENT, getSavedRecipes, saveRecipe, unsaveRecipe, type BrewitStorageEventDetail, } from "@/lib/browser-storage";
import { Icon } from "./Icon";
/**
 * 서버 레시피 상세에서도 사용할 수 있는 작은 브라우저 저장소 경계.
 * 초기값은 서버/클라이언트가 같도록 false로 두고, 마운트 후 실제 보관 상태를 읽는다.
 */
export function SaveRecipeButton({ recipe }: {
    recipe: Recipe;
}) {
    const [notice, setNotice] = useState("");
    const [pending, setPending] = useState(false);
    const remoteCapable = /^[0-9a-f-]{36}$/i.test(recipe.id);
    const subscribe = useCallback((onStoreChange: () => void) => {
        const onStorage = (event: StorageEvent) => {
            if (event.key === BROWSER_STORAGE_KEYS.savedRecipes)
                onStoreChange();
        };
        const onBrewitStorage = (event: Event) => {
            const detail = (event as CustomEvent<BrewitStorageEventDetail>).detail;
            if (detail?.key === BROWSER_STORAGE_KEYS.savedRecipes)
                onStoreChange();
        };
        window.addEventListener("storage", onStorage);
        window.addEventListener(BREWIT_STORAGE_EVENT, onBrewitStorage);
        return () => {
            window.removeEventListener("storage", onStorage);
            window.removeEventListener(BREWIT_STORAGE_EVENT, onBrewitStorage);
        };
    }, []);
    const getSnapshot = useCallback(() => getSavedRecipes().some((item) => item.id === recipe.id), [recipe.id]);
    const saved = useSyncExternalStore(subscribe, getSnapshot, () => false);
    useEffect(() => {
        if (!remoteCapable)
            return;
        let active = true;
        void Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.")).then((response) => response.ok ? response.json() as Promise<{
            recipes?: Recipe[];
        }> : null)
            .then((payload) => {
            if (active && payload?.recipes?.some((item) => item.id === recipe.id))
                saveRecipe(recipe);
        })
            .catch(() => undefined);
        return () => { active = false; };
    }, [recipe, remoteCapable]);
    async function toggleSave() {
        if (pending)
            return;
        const didStore = saved ? unsaveRecipe(recipe.id) : saveRecipe(recipe);
        if (!didStore) {
            setNotice("보관함을 업데이트하지 못했어요. 브라우저 저장 공간을 확인해 주세요.");
            return;
        }
        const nextSaved = !saved;
        setNotice(nextSaved ? "이 기기에서 Star했습니다." : "Star를 해제했습니다.");
        if (!remoteCapable)
            return;
        setPending(true);
        try {
            const response = await Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."));
            if (response.ok)
                setNotice(nextSaved ? "계정에 Star를 저장했습니다." : "계정에서 Star를 해제했습니다.");
            else if (response.status === 401 || response.status === 503)
                setNotice("이 기기에 반영했습니다. 계정에는 연결되지 않았습니다.");
            else if (!response.ok) {
                if (saved)
                    saveRecipe(recipe);
                else
                    unsaveRecipe(recipe.id);
                setNotice("계정 저장에 실패해 이전 상태로 되돌렸어요. 다시 눌러 주세요.");
            }
        }
        catch {
            if (saved)
                saveRecipe(recipe);
            else
                unsaveRecipe(recipe.id);
            setNotice("연결에 실패해 이전 상태로 되돌렸어요. 다시 눌러 주세요.");
        }
        finally {
            setPending(false);
        }
    }
    return (<div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
      <button type="button" disabled={pending} aria-busy={pending} onClick={() => void toggleSave()} aria-pressed={saved} className={`pressable inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[13px] font-bold ${saved ? "border-accent bg-accent text-on-accent" : "border-hair bg-g10 text-body"}`}>
        <Icon name="star" className={saved ? "[fill:currentColor] [stroke-width:2.2]" : ""}/>
        {pending ? "저장 중…" : saved ? "Starred" : "Star"}
        {recipe.saves > 0 && <span className="tnum border-l border-current/20 pl-2">{recipe.saves}</span>}
      </button>
      <span aria-live="polite" className="text-[12px] leading-[1.5] text-mute">
        {notice}
      </span>
      {!saved && notice === "Star를 해제했습니다." && <button type="button" className="min-h-11 text-[13px] font-semibold text-accent" onClick={() => void toggleSave()}>실행 취소</button>}
    </div>);
}
