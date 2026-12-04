"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { METHODS, ROASTS, type Recipe, type Step } from "@/lib/types";
import { createAndSaveRecipe, getOwnedRecipes, getSavedRecipes, saveOwnedRecipe, saveRecipe } from "@/lib/browser-storage";
import { createPersonalRecipe } from "@/lib/personal-recipes";
import { safeHttpUrl } from "@/lib/safe-url";
import { buildBrewPlan, formatBrewClock } from "@/lib/brew-timeline";
import type { YouTubeSource } from "@/lib/youtube";
import { YouTubeImporter } from "./YouTubeImporter";
type Phase = {
    kind: "pour" | "wait" | "drain";
    duration: number;
    target: number;
    desc: string;
};
type Form = {
    title: string;
    method: Recipe["method"];
    roast: Recipe["roast"];
    bean: string;
    roaster: string;
    dose: number;
    water: number;
    temp: number;
    grind: string;
    desc: string;
    sourceUrl: string;
    sourceAuthor: string;
    confirmed: boolean;
    phases: Phase[];
};
const initial: Form = { title: "", method: "V60", roast: "미지정", bean: "", roaster: "", dose: 20, water: 300, temp: 92, grind: "", desc: "", sourceUrl: "", sourceAuthor: "", confirmed: false, phases: [{ kind: "pour", duration: 40, target: 40, desc: "뜸 들이기" }, { kind: "pour", duration: 80, target: 300, desc: "목표 물량까지 붓기" }, { kind: "drain", duration: 30, target: 300, desc: "물이 빠질 때까지 기다리기" }] };
function fromRecipe(recipe: Recipe, copy: boolean): Form {
    return { ...initial, title: recipe.title + (copy ? " (복사)" : ""), method: recipe.method, roast: recipe.roast, bean: recipe.bean ?? "", roaster: recipe.roaster ?? "", dose: recipe.dose, water: recipe.water, temp: recipe.temp, grind: recipe.grind ?? "", desc: recipe.desc, sourceUrl: recipe.sourceUrl ?? "", sourceAuthor: recipe.author, confirmed: !recipe.sourceUrl, phases: buildBrewPlan(recipe.steps, recipe.water, recipe.desc).map((step) => ({ kind: step.kind, duration: step.durationSeconds, target: step.targetWater ?? 0, desc: step.desc })) };
}
function validDraft(value: unknown): value is Form {
    if (!value || typeof value !== "object")
        return false;
    const draft = value as Form;
    return typeof draft.title === "string" && typeof draft.desc === "string" && METHODS.includes(draft.method) && ROASTS.includes(draft.roast)
        && ["bean", "roaster", "grind", "sourceUrl", "sourceAuthor"].every((key) => typeof (draft as unknown as Record<string, unknown>)[key] === "string")
        && [draft.dose, draft.water, draft.temp].every(Number.isFinite) && typeof draft.confirmed === "boolean" && Array.isArray(draft.phases) && draft.phases.length > 0 && draft.phases.length <= 30
        && draft.phases.every((step) => ["pour", "wait", "drain"].includes(step.kind) && Number.isFinite(step.duration) && Number.isFinite(step.target) && typeof step.desc === "string");
}
export function CreateRecipeForm({ cloudEnabled, sourceRecipe = null, editId = "", copyId = "" }: {
    cloudEnabled: boolean;
    sourceRecipe?: Recipe | null;
    editId?: string;
    copyId?: string;
}) {
    const [form, setForm] = useState<Form>(initial);
    const [page, setPage] = useState(0);
    const [ready, setReady] = useState(false);
    const [status, setStatus] = useState("idle");
    const [message, setMessage] = useState("");
    const [draftStatus, setDraftStatus] = useState("");
    const [savedId, setSavedId] = useState("");
    const [original, setOriginal] = useState<Recipe | null>(null);
    const key = "brewit.recipe-draft.v2." + (editId || copyId || "new");
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            const source = sourceRecipe ?? [...getOwnedRecipes(), ...getSavedRecipes()].find((recipe) => recipe.id === (editId || copyId));
            if (editId && !source) {
                setMessage("수정할 원본을 찾지 못했어요. 보관함에서 다시 열어 주세요.");
                setStatus("missing");
                setReady(true);
                return;
            }
            if (source) {
                setOriginal(source);
                setForm(fromRecipe(source, Boolean(copyId)));
            }
            try {
                const value: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
                if (validDraft(value)) {
                    setForm(value);
                    setDraftStatus("작성 중이던 초안을 복원했어요.");
                }
            }
            catch {
                setDraftStatus("이 브라우저에서는 초안 자동 저장을 사용할 수 없어요.");
            }
            setReady(true);
        });
        return () => cancelAnimationFrame(frame);
    }, [key, editId, copyId, sourceRecipe]);
    useEffect(() => {
        if (!ready || status === "saved" || status === "missing")
            return;
        const timer = setTimeout(() => { try {
            localStorage.setItem(key, JSON.stringify(form));
            setDraftStatus("초안이 이 기기에 저장됨");
        }
        catch {
            setDraftStatus("초안을 저장하지 못했어요. 페이지를 떠나지 말고 내용을 복사해 주세요.");
        } }, 300);
        return () => clearTimeout(timer);
    }, [form, key, ready, status]);
    const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((current) => ({ ...current, [key]: value }));
    function updatePhase(index: number, change: Partial<Phase>) { set("phases", form.phases.map((phase, i) => i === index ? { ...phase, ...change } : phase)); }
    function movePhase(index: number, direction: number) { const phases = [...form.phases]; const target = index + direction; if (target < 0 || target >= phases.length)
        return; [phases[index], phases[target]] = [phases[target], phases[index]]; set("phases", phases); }
    function selectSource(source: YouTubeSource) { setForm((current) => ({ ...current, title: current.title || source.title, sourceUrl: source.url, sourceAuthor: source.channel, confirmed: false })); }
    const totalSeconds = form.phases.reduce((sum, step) => sum + step.duration, 0);
    const steps: Step[] = form.phases.map((phase, index) => {
        const elapsed = form.phases.slice(0, index).reduce((sum, item) => sum + item.duration, 0);
        const target = form.phases.slice(0, index + 1).findLast((item) => item.kind === "pour")?.target ?? 0;
        const step = { time: formatBrewClock(elapsed), water: target + "g", desc: phase.desc.trim() || (phase.kind === "pour" ? "물 붓기" : phase.kind === "drain" ? "배수 기다리기" : "대기"), kind: phase.kind, durationSeconds: phase.duration };
        return step;
    });
    function validate(): string {
        if (!form.title.trim())
            return "레시피 이름을 입력해 주세요.";
        if (form.dose <= 0 || form.dose > 500 || form.water <= 0 || form.water > 5000 || form.temp <= 0 || form.temp > 100)
            return "원두 0–500g, 물 0–5000g, 온도 0–100°C 범위에서 0보다 큰 값을 입력해 주세요.";
        if (form.sourceUrl && !form.confirmed)
            return "영상과 추출 수치를 직접 확인한 뒤 확인란을 선택해 주세요.";
        let water = 0;
        for (const phase of form.phases) {
            if (!Number.isFinite(phase.duration) || phase.duration <= 0 || phase.duration > 3600)
                return "각 단계의 시간을 1–3600초로 입력해 주세요.";
            if (phase.kind === "pour") {
                if (phase.target < water || phase.target > form.water || phase.target <= 0)
                    return "누적 물량은 이전 단계 이상, 총 물량 이하로 입력해 주세요.";
                water = phase.target;
            }
        }
        return water !== form.water ? "마지막 붓기의 누적 물량을 총 물량과 맞춰 주세요." : "";
    }
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const error = validate();
        if (error) {
            setMessage(error);
            return;
        }
        setStatus("saving");
        setMessage("");
        const draft = { ...form, author: form.sourceAuthor || undefined, steps };
        const recipe = editId && original ? { ...createPersonalRecipe(draft), id: original.id, createdAt: original.createdAt, userId: original.userId } : createAndSaveRecipe(draft);
        if (!recipe || (editId && !saveOwnedRecipe(recipe))) {
            setStatus("idle");
            setMessage("원본을 저장하지 못했어요. 저장 공간을 확인해 주세요.");
            return;
        }
        setSavedId(recipe.id);
        let result = "내 레시피 원본을 이 기기에 저장했어요.";
        if (cloudEnabled && !editId) {
            try {
                const response = await Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."));
                if (response.ok) {
                    const payload = await response.json() as {
                        recipe?: Recipe;
                    };
                    if (payload.recipe) {
                        saveRecipe(payload.recipe);
                        result = "이 기기의 원본과 계정의 사본을 저장했어요. 계정 사본에 Star를 표시했습니다.";
                    }
                }
                else
                    result += " 계정에는 저장되지 않았어요. 로그인과 연결 상태를 확인해 주세요.";
            }
            catch {
                result += " 계정 저장에 실패했어요. 이 기기의 원본은 안전합니다.";
            }
        }
        else if (editId)
            result += " 계정에 올린 사본은 변경되지 않습니다.";
        try {
            localStorage.removeItem(key);
        }
        catch { }
        setMessage(result);
        setStatus("saved");
    }
    if (!ready)
        return <p className="p-6" role="status">초안을 준비하는 중…</p>;
    if (status === "missing")
        return <div className="p-6"><p role="alert">{message}</p><Link className="button-secondary mt-4" href="/saved">보관함으로</Link></div>;
    if (status === "saved")
        return <section className="mx-[var(--pad)] rounded-2xl bg-surface p-6"><h2 className="text-2xl font-semibold">레시피를 저장했어요.</h2><p className="mt-3 text-sm text-body" role="status">{message}</p><div className="mt-6 flex flex-wrap gap-3"><Link className="button-primary" href={`/recipe/${savedId}`}>레시피 열고 추출하기</Link><Link className="button-secondary" href="/saved">보관함</Link></div></section>;
    return <form onSubmit={submit} noValidate className="px-[var(--pad)] pb-8">
    <div className="segmented" aria-label="작성 단계">{["기본 정보", "추출 단계", "미리보기"].map((label, index) => <button type="button" key={label} aria-pressed={page === index} onClick={() => { setPage(index); setMessage(""); }}>{index + 1}. {label}</button>)}</div>
    <div className="my-4 flex items-center justify-between gap-3"><p className="text-[12px] text-mute" role="status">{draftStatus}</p><button type="button" className="min-h-11 text-[12px] text-mute" onClick={() => { if (window.confirm("작성 중인 초안을 초기화할까요? 저장된 원본은 유지됩니다.")) {
        setForm(original ? fromRecipe(original, Boolean(copyId)) : initial);
        setPage(0);
    } }}>초안 초기화</button></div>
    {page === 0 && <div className="space-y-5">
      <details className="rounded-2xl border border-hair p-4"><summary className="min-h-11 cursor-pointer py-2 text-sm font-semibold">YouTube 영상 출처 연결</summary><YouTubeImporter onSelect={selectSource}/></details>
      {form.sourceUrl && <div className="rounded-xl bg-accent-soft p-4 text-sm"><a className="text-accent underline" href={safeHttpUrl(form.sourceUrl) ?? "#"} target="_blank" rel="noopener noreferrer">연결된 영상 보기 ↗</a><p className="mt-2">제목과 출처만 연결했습니다. 원두·물·시간은 영상에서 가져온 값이 아닙니다.</p><label className="mt-3 flex min-h-11 items-center gap-2"><input type="checkbox" checked={form.confirmed} onChange={(event) => set("confirmed", event.target.checked)}/>영상과 모든 추출 수치를 확인했어요</label><button type="button" className="min-h-11 text-mute" onClick={() => { set("sourceUrl", ""); set("sourceAuthor", ""); }}>출처 연결 해제</button></div>}
      <label className="block text-sm font-medium">레시피 이름<input className="field mt-2" value={form.title} onChange={(event) => set("title", event.target.value)} maxLength={80} placeholder="예: 아침의 V60"/></label>
      <div className="grid grid-cols-2 gap-3"><label className="text-sm">추출 도구<select className="field mt-2" value={form.method} onChange={(event) => set("method", event.target.value as Recipe["method"])}>{METHODS.map((value) => <option key={value}>{value}</option>)}</select></label><label className="text-sm">로스팅<select className="field mt-2" value={form.roast} onChange={(event) => set("roast", event.target.value as Recipe["roast"])}>{ROASTS.map((value) => <option key={value}>{value}</option>)}</select></label></div>
      <div className="grid grid-cols-3 gap-3">{([["dose", "원두 g"], ["water", "물 g"], ["temp", "온도 °C"]] as const).map(([key, label]) => <label className="text-sm" key={key}>{label}<input className="field mt-2" type="number" inputMode="decimal" value={form[key]} onChange={(event) => set(key, Number(event.target.value))}/></label>)}</div>
      <p className="tnum text-sm text-mute">비율 {form.dose > 0 ? "1:" + (form.water / form.dose).toFixed(1) : "—"}</p>
      <details><summary className="min-h-11 cursor-pointer py-3 text-sm">원두·로스터리·분쇄도 추가</summary>{([["bean", "원두"], ["roaster", "로스터리"], ["grind", "분쇄도"]] as const).map(([key, label]) => <label className="mt-3 block text-sm" key={key}>{label}<input className="field mt-2" value={form[key]} onChange={(event) => set(key, event.target.value)} maxLength={80}/></label>)}</details>
    </div>}
    {page === 1 && <section><h2 className="text-lg font-semibold">붓고, 기다리는 순서</h2><p className="mt-2 text-sm text-mute">예시 단계를 내 방식에 맞게 수정하세요. 물량은 저울의 누적 목표입니다.</p>
      <div className="mt-5 space-y-4">{form.phases.map((phase, index) => <fieldset key={index} className="rounded-2xl border border-hair p-4"><legend className="px-1 text-sm font-semibold">{index + 1}단계</legend><div className="grid grid-cols-2 gap-3"><label className="text-sm">동작<select className="field mt-1" value={phase.kind} onChange={(event) => updatePhase(index, { kind: event.target.value as Phase["kind"] })}><option value="pour">붓기</option><option value="wait">대기</option><option value="drain">배수</option></select></label><label className="text-sm">시간 (초)<input className="field mt-1" type="number" min="1" max="3600" value={phase.duration} onChange={(event) => updatePhase(index, { duration: Number(event.target.value) })}/></label></div>{phase.kind === "pour" && <label className="mt-3 block text-sm">누적 목표 (g)<input className="field mt-1" type="number" min="0" value={phase.target} onChange={(event) => updatePhase(index, { target: Number(event.target.value) })}/></label>}<label className="mt-3 block text-sm">안내 문구<input className="field mt-1" value={phase.desc} onChange={(event) => updatePhase(index, { desc: event.target.value })} maxLength={160}/></label><div className="mt-2 flex gap-4 text-sm"><button type="button" className="min-h-11 disabled:opacity-30" disabled={index === 0} aria-label={`${index + 1}단계 위로`} onClick={() => movePhase(index, -1)}>↑ 위로</button><button type="button" className="min-h-11 disabled:opacity-30" disabled={index === form.phases.length - 1} aria-label={`${index + 1}단계 아래로`} onClick={() => movePhase(index, 1)}>↓ 아래로</button><button type="button" className="ml-auto min-h-11 text-mute disabled:opacity-30" disabled={form.phases.length === 1} onClick={() => set("phases", form.phases.filter((_, i) => i !== index))}>삭제</button></div></fieldset>)}</div>
      <button type="button" disabled={form.phases.length >= 30} className="button-secondary mt-4 w-full" onClick={() => set("phases", [...form.phases, { kind: "pour", duration: 30, target: form.water, desc: "" }])}>+ 단계 추가</button>
    </section>}
    {page === 2 && <section><h2 className="text-2xl font-semibold">{form.title || "이름 없는 레시피"}</h2><p className="tnum mt-3 text-sm text-mute">{form.method} · {form.dose}g → {form.water}g · {form.temp}°C · {formatBrewClock(totalSeconds)}</p><ol className="mt-5 divide-y divide-hair">{steps.map((step, index) => <li className="grid grid-cols-[60px_1fr] gap-3 py-4" key={index}><span className="tnum text-accent">{step.time}</span><div><strong className="text-sm">누적 {step.water} · {step.durationSeconds}초</strong><p className="mt-1 text-sm text-body">{step.desc}</p></div></li>)}</ol><label className="mt-5 block text-sm">맛과 메모<textarea className="field mt-2 min-h-28" value={form.desc} onChange={(event) => set("desc", event.target.value)} maxLength={1000}/></label></section>}
    {message && <p className="mt-5 rounded-xl bg-accent-soft p-4 text-sm text-red-700" role="alert">{message}</p>}
    <div className="sticky bottom-0 -mx-[var(--pad)] mt-6 flex gap-3 border-t border-hair bg-white/95 px-[var(--pad)] py-4 backdrop-blur"><button type="button" className="button-secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>이전</button>{page < 2 ? <button type="button" className="button-primary flex-1" onClick={() => setPage(page + 1)}>다음</button> : <button type="submit" className="button-primary flex-1" disabled={status === "saving"}>{status === "saving" ? "저장 중…" : editId ? "원본 수정 저장" : "내 레시피 저장"}</button>}</div>
  </form>;
}
