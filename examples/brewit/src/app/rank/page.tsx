import Link from "next/link";
import { listRecipes, ratio } from "@/lib/recipes";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";

export default async function RankPage() {
  const all = await listRecipes();
  const anyLike = all.some((r) => r.likes > 0);
  // 좋아요가 하나도 없으면 "좋아요순"은 거짓말이다 — 값이 있는 축으로 줄 세우고 그렇다고 쓴다
  const list = all.filter((recipe) => recipe.likes > 0).sort((a, b) => b.likes - a.likes);
  return (
    <>
      <PageHeader
        title="랭킹"
        sub={anyLike ? "좋아요가 많은 순" : "아직 인기 순위를 매길 만큼의 기록이 없어요."}
        back="/"
      />
      <div className="px-[var(--pad)]">
        {!anyLike && <Link href="/recipes" className="button-secondary">전체 레시피 둘러보기</Link>}
        {list.map((r, i) => (
          <Link key={r.id} href={`/recipe/${r.id}`} className="flex items-baseline gap-4 border-b border-hair py-[18px]">
            <span className="tnum w-[30px] shrink-0 text-[15px] text-mute">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-medium tracking-[-.2px]">{r.title}</span>
              <span className="block text-[12.5px] text-mute">
                {r.bean ? `${r.bean} · ` : ""}{r.method} · {r.author}
              </span>
            </span>
            <span className="tnum shrink-0 self-center text-[13px] font-bold text-body">
              {anyLike ? (<><Icon name="heart" className="inline h-[15px] w-[15px] text-accent" /> {r.likes}</>) : ratio(r)}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
