import Image from "next/image";
import Link from "next/link";
import { listRecipes, ratio } from "@/lib/recipes";
import { METHODS } from "@/lib/types";
import { BrewMethodIcon } from "@/components/BrewMethodIcon";
import { RecipeCard } from "@/components/RecipeCard";
import { Icon } from "@/components/Icon";
import { RecentBrew } from "@/components/RecentBrew";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ m?: string; q?: string }> }) {
  const { m = "전체", q = "" } = await searchParams;
  const list = await listRecipes({ method: m, q });
  const featured = list.find((recipe) => recipe.steps.some((step) => /\d/.test(step.time) && /\d/.test(step.water))) ?? list[0];
  const remaining = featured ? list.filter((recipe) => recipe.id !== featured.id) : [];
  const filtered = Boolean(q || m !== "전체");
  return <>
    <header className="mast sticky top-0 z-40 flex items-center justify-between border-b border-hair2 bg-paper px-[var(--pad)] py-3">
      <Link href="/" className="text-[22px] font-bold tracking-[-1px]">brew<span className="text-accent">it.</span></Link>
      <Link href="/near" className="pressable flex min-h-11 items-center gap-2 rounded-full px-3 text-[13px] text-mute"><Icon name="pin" />근처 카페</Link>
    </header>
    <div className="px-[var(--pad)] pt-6">
      <div className="flex items-end justify-between"><div><p className="m-0 text-[12px] text-mute">한 잔씩 쌓이는 취향</p><h1 className="mt-1 text-[30px] font-semibold tracking-[-1px]">오늘의 브루</h1></div><Link className="min-h-11 py-3 text-[13px] text-accent" href="/saved">내 레시피 ↗</Link></div>
      <form className="mt-5 flex min-h-[48px] items-center gap-2 rounded-[14px] border border-hair bg-bg px-3 focus-within:border-accent">
        <Icon name="search" className="text-mute" /><input name="q" defaultValue={q} placeholder="레시피, 원두, 로스터리" aria-label="레시피 검색" className="min-h-11 min-w-0 flex-1 bg-transparent outline-none" />
        {m !== "전체" && <input type="hidden" name="m" value={m} />}
        <button className="min-h-11 px-2 text-[13px] font-semibold text-accent">검색</button>
      </form>
      <nav aria-label="추출 방식 선택" className="-mx-1 mt-5 flex gap-3 overflow-x-auto px-1 pb-3">
        <Link href={q ? `/?q=${encodeURIComponent(q)}#guides` : "/#guides"} aria-current={m === "전체" ? "page" : undefined} className="pressable flex shrink-0 flex-col items-center gap-2 rounded-xl"><span className="method-disc" data-active={m === "전체"}><Icon name="compass" className="h-7 w-7" /></span><span className="text-[12px] text-mute">전체</span></Link>
        {METHODS.map((method) => <Link key={method} href={{ pathname: "/", query: { m: method, ...(q && { q }) }, hash: "guides" }} aria-current={m === method ? "page" : undefined} className="pressable flex shrink-0 flex-col items-center gap-2 rounded-xl"><span className="method-disc" data-active={m===method}><BrewMethodIcon method={method} className="h-8 w-8" /></span><span className={`text-[12px] ${m===method ? "font-semibold text-accent" : "text-mute"}`}>{method}</span></Link>)}
      </nav>
      {!filtered && <RecentBrew />}
      <section id="guides" className="scroll-mt-24 pt-5" aria-labelledby="guide-title">
        <div className="mb-4 flex items-center justify-between"><h2 id="guide-title" className="text-[16px] font-semibold">{filtered ? `${m === "전체" ? "검색" : m} 결과 · ${list.length}개` : "한 잔의 시작"}</h2><Link href="/recipes" className="min-h-11 py-3 text-[13px] text-mute">전체 보기 ↗</Link></div>
        {featured ? <div className="lg:grid lg:grid-cols-[1fr_1fr] lg:items-start lg:gap-7">
          <Link href={`/recipe/${featured.id}`} className="brew-stage pressable block p-5">
            {featured.method === "V60" ? <Image className="brew-stage__object" src="/images/brewit-pourover.png" alt="" width={900} height={900} priority /> : <BrewMethodIcon method={featured.method} className="brew-stage__icon" />}
            <div className="relative z-10 max-w-[58%]"><span className="text-[12px] font-semibold text-accent">{featured.method}</span><h3 className="mt-3 line-clamp-3 text-[24px] font-semibold leading-[1.18] tracking-[-.6px]">{featured.title}</h3><p className="tnum mt-3 text-[13px] text-body">{featured.dose}g · {featured.water}g · {ratio(featured)}</p><span className="mt-6 inline-flex items-center gap-2 text-[13px] font-semibold text-accent">레시피 열기 <Icon name="arrow" className="h-4 w-4" /></span></div>
          </Link>
          <div className="mt-5 lg:mt-0">{remaining.slice(0, filtered ? remaining.length : 4).map((recipe) => <RecipeCard key={recipe.id} r={recipe} />)}{!filtered && <Link href="/recipes" className="button-secondary mt-5 w-full">전체 {list.length}개 레시피</Link>}</div>
        </div> : <div className="rounded-2xl bg-surface p-8 text-center"><p>찾은 레시피가 없어요.</p><Link href="/" className="button-secondary mt-4">조건 지우기</Link></div>}
      </section>
    </div>
  </>;
}
