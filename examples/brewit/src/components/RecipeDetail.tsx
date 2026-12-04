import Link from "next/link";
import { cvaScore } from "@/lib/cva";
import { extractionYield } from "@/lib/grinders";
import { safeHttpUrl } from "@/lib/safe-url";
import { CVA_SECTIONS, TASTE_AXES, type Recipe } from "@/lib/types";
import { Radar } from "@/components/Radar";
import { Icon } from "@/components/Icon";
import { SaveRecipeButton } from "@/components/SaveRecipeButton";
import { MyGrindSetting } from "@/components/MyGrindSetting";
import { BrewSession } from "@/app/recipe/[id]/BrewSession";
import { buildBrewPlan, formatBrewClock } from "@/lib/brew-timeline";

export function RecipeDetail({ recipe: r }: { recipe: Recipe }) {
  const plan = buildBrewPlan(r.steps, r.water, r.desc);
  // 저장 시점 검증을 통과하지 못한 옛 데이터가 있을 수 있다 — 렌더에서 한 번 더 막는다
  const sourceUrl = safeHttpUrl(r.sourceUrl);

  const score = cvaScore(r.cupping);
  const ey = r.tds ? extractionYield(r.dose, r.water, r.tds) : null;

  return (
    <>
      <div className="mast sticky top-0 z-40 flex items-center justify-between border-b border-transparent bg-paper px-[calc(var(--pad)-8px)] py-3">
        <Link href="/" aria-label="탐색으로 돌아가기" className="pressable flex h-11 w-11 items-center justify-center rounded-full text-ink">
          <Icon name="back" />
        </Link>
        <span className="text-[13px] font-semibold text-mute">레시피</span>
      </div>

      <article className="px-[var(--pad)] pt-7">
        <header>
          <div className="flex items-center gap-2 text-[12px] font-bold tracking-[.02em] text-accent">
            {r.method}
            {r.roast !== "미지정" && ` · ${r.roast}`}
            {score != null && <span className="tnum font-semibold text-mute">· CVA {score}</span>}
          </div>
          <h1 className="m-0 mt-3 max-w-[620px] text-[clamp(30px,8vw,42px)] font-bold leading-[1.08] tracking-[-1.5px] text-ink">
            {r.title}
          </h1>
          {r.bean && <p className="mt-4 text-[14px] leading-[1.6] text-body">{r.bean}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-mute">
            <span>
              {r.author}
              {r.roaster ? ` · ${r.roaster}` : ""}
            </span>
            {sourceUrl && (
              <a
                href={sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="원본 레시피 보기, 새 탭에서 열림"
                className="pressable inline-flex min-h-8 items-center gap-1 border-b border-accent font-semibold text-accent no-underline"
              >
                원본 레시피
                <Icon name="arrow" className="h-[14px] w-[14px]" />
              </a>
            )}
          </div>
          <SaveRecipeButton recipe={r} />
        </header>

        <section className="mt-7 border-y border-hair py-4" aria-labelledby="brew-metrics-title">
          <h2 id="brew-metrics-title" className="sr-only">추출 기준</h2>
          <div className="flex">
            {[
              { v: `${r.dose}`, u: "g", l: "원두" },
              { v: `${r.water}`, u: "g", l: "물" },
              { v: `1:${(r.water / r.dose).toFixed(1)}`, u: "", l: "비율" },
            ].map((s, i) => (
              <div key={s.l} className={`relative flex-1 text-center ${i ? "border-l border-hair" : ""}`}>
                <div className="tnum text-[22px] font-semibold tracking-[-1.2px] text-ink">
                  {s.v}
                  {s.u && <span className="ml-0.5 font-sans text-[13.5px] font-semibold text-mute">{s.u}</span>}
                </div>
                <div className="mt-1.5 text-[12.5px] text-mute">{s.l}</div>
              </div>
            ))}
          </div>
        </section>

        <dl className="grid grid-cols-2 border-b border-hair py-4 text-[13px] text-body">
          <div className="border-r border-hair pr-3">
            <dt className="text-[11px] text-mute">물 온도</dt>
            <dd className="tnum m-0 mt-1 font-semibold">{r.temp}°C</dd>
          </div>
          <div className="pl-3">
            <dt className="text-[11px] text-mute">분쇄도</dt>
            <dd className="m-0 mt-1 font-semibold">{r.grind ?? "미기록"}{r.grindUm && <span className="tnum text-mute"> · {r.grindUm}µm</span>}</dd>
          </div>
          {ey != null && (
            <div className="col-span-2 mt-3 border-t border-hair2 pt-3">
              <dt className="text-[11px] text-mute">추출 수율</dt>
              <dd className="tnum m-0 mt-1 font-semibold">{ey}%</dd>
            </div>
          )}
        </dl>

        <BrewSession
          recipe={r}
          title={r.title}
          method={r.method}
          dose={r.dose}
          water={r.water}
          temp={r.temp}
          steps={r.steps}
        />

        <section className="mt-9" aria-labelledby="brew-timeline-title">
          <h2 id="brew-timeline-title" className="mb-5 text-[15px] font-bold tracking-[-.25px]">추출 타임라인</h2>
          {r.steps.length > 0 ? (
            <ol className="m-0 list-none border-b border-hair p-0" aria-label="추출 단계">
              {plan.map((s, i) => (
                <li key={`${s.time}-${i}`} className="grid grid-cols-[42px_64px_1fr] gap-2 border-t border-hair py-4">
                  <span className="tnum text-[11px] font-bold text-mute">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="tnum text-[12px] font-bold text-accent">{formatBrewClock(s.startSeconds)}{s.estimated && <small className="block text-mute">추정</small>}</span>
                  <div className="min-w-0">
                    <span className="tnum text-[14px] font-semibold tracking-[-.3px]">{s.targetWater != null ? `누적 ${s.targetWater}g` : "물량 미기록"} · {s.kind === "pour" ? "붓기" : s.kind === "drain" ? "배수" : "대기"}</span>
                    <p className="m-0 mt-1 text-[13px] leading-[1.55] text-body">{s.desc || "다음 푸어를 이어가세요."}</p>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="border-y border-hair py-4 text-[13px] leading-[1.6] text-mute">
              기록된 단계가 없어 총 {r.water}g을 기준으로 집중 모드를 시작합니다.
            </p>
          )}
        </section>

        {r.grindUm && <MyGrindSetting grindUm={r.grindUm} kind={r.grindUmKind} />}

        <h2 className="mt-9 mb-4 text-[15px] font-bold tracking-[-.25px]">테이스팅 노트</h2>
        {r.taste ? (
          <div className="flex justify-center pb-5">
            <Radar axes={TASTE_AXES.map((a) => ({ label: a, v: r.taste![a], max: 5 }))} size={210} labels />
          </div>
        ) : r.cupping ? (
          <div className="flex justify-center pb-5">
            <Radar axes={CVA_SECTIONS.map(([k, l]) => ({ label: l, v: r.cupping![k], max: 9 }))} size={230} labels />
          </div>
        ) : (
          <p className="pb-5 text-[13px] text-mute">아직 평가가 없어요.</p>
        )}
        {r.desc && (
          <>
            <h2 className="m-0 mt-8 mb-3 text-[14px] font-semibold tracking-[-.2px]">노트</h2>
            <p className="text-[13.5px] leading-[1.75] text-body">{r.desc}</p>
          </>
        )}
      </article>
    </>
  );
}
