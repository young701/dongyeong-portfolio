"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { COLAB_PATTERNS, ProjectGroup, PROJECTS, assetPath } from "@/data/dongyeong";
import { OriginalProjectList as ProjectList } from "@/components/OriginalProjectList";
import { WorkGallery } from "@/components/WorkGallery";
import { Minimap } from "@/components/Minimap";

type FilterOption = "all" | ProjectGroup;

const FILTERS: Array<{ id: FilterOption; label: string }> = [
  { id: "all", label: "전체" },
  { id: "live", label: "라이브 앱" },
  { id: "build", label: "개인 제작" },
  { id: "colab", label: "Colab 랩" },
];

// Work 페이지: 카테고리 필터 + 1줄 요약/스택 카드 + 3단계 미니 흐름도 카드 + Colab 3대 패턴 랩
export default function WorkIndex({ initialView = "list", archive = false }: { initialView?: "list" | "gallery"; archive?: boolean }) {
  const [filter, setFilter] = useState<FilterOption>("all");
  const [view, setView] = useState<"list" | "gallery">(initialView);

  const mainProjects = PROJECTS.filter((p) => {
    if (filter === "all") return true;
    return p.group === filter;
  });

  const colabProjects = PROJECTS.filter((p) => p.tier === "lab");

  return (
    <div className="dd-root work-root min-h-screen pb-28" data-view={view}>
      <Minimap />

      <div className="dd-container">
        <header className="border-b pb-8" style={{ borderColor: "var(--colors-gray6)" }}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="t-eyebrow uppercase">
                WORK · {PROJECTS.length} PROJECTS
              </div>
              <h1 className="t-h1 mt-2">
                Work
              </h1>

            </div>

            <div
              className="inline-flex rounded-full border p-1 text-xs"
              style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--sheet-bg)" }}
              role="tablist"
            >
              <button
                type="button"
                role="tab"
                aria-selected={view === "list"}
                onClick={() => setView("list")}
                className="rounded-full px-3.5 py-1.5 font-medium transition-colors"
                style={{
                  backgroundColor: view === "list" ? "var(--colors-gray12)" : "transparent",
                  color: view === "list" ? "var(--sheet-bg)" : "var(--colors-gray11)",
                }}
              >
                List
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "gallery"}
                onClick={() => setView("gallery")}
                className="rounded-full px-3.5 py-1.5 font-medium transition-colors"
                style={{
                  backgroundColor: view === "gallery" ? "var(--colors-gray12)" : "transparent",
                  color: view === "gallery" ? "var(--sheet-bg)" : "var(--colors-gray11)",
                }}
              >
                Gallery
              </button>
            </div>
          </div>

          {/* 카테고리 필터 칩 */}
          <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="프로젝트 카테고리 필터">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className="rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors"
                  style={
                    active
                      ? {
                          borderColor: "var(--accent)",
                          backgroundColor: "var(--accent)",
                          color: "var(--accent-ink)",
                        }
                      : {
                          borderColor: "var(--colors-gray6)",
                          backgroundColor: "var(--sheet-bg)",
                          color: "var(--colors-gray11)",
                        }
                  }
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* 메인 목록 / 갤러리 */}
        {view === "list" ? <ProjectList projects={mainProjects} /> : <WorkGallery projects={mainProjects} />}

        <section className="my-16"><h2 className="t-h2">Apps</h2><a className="inline-block mt-4 underline" href="https://instant-beryl-d0edcxs.tmp.now">Brewit · Temporary ↗</a><div className="mt-6 grid gap-3 sm:grid-cols-2">{[["Dashboard","dashboard"],["Poster Grid","poster"],["Blender · Three.js","blender"],["하고재비","hagojaebi"],["Board","board"],["Magazine","magazine"],["Slot Machine","slot-machine"]].map(([title,path])=><a key={path} href={assetPath(`/apps/${path}/index.html`)} className="rounded-xl border p-5" style={{borderColor:"var(--colors-gray6)"}}>{title} ↗</a>)}</div></section>
        {/* 하단 Colab 3대 패턴 랩 (전체 보기 시 압축 아카이브로 제시) */}
        {filter === "all" && !archive && (
          <section className="mt-16 border-t pt-12" style={{ borderColor: "var(--colors-gray6)" }}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div
                  className="text-xs font-medium uppercase tracking-[0.12em]"
                  style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                >
                  DATA &amp; AUTOMATION LAB · GOOGLE COLAB ({colabProjects.length})
                </div>
                <h2 className="mt-1 text-xl font-medium tracking-tight" style={{ color: "var(--colors-gray12)" }}>
                  데이터 · 기획 파이프라인 3대 패턴
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setFilter("colab")}
                className="text-xs underline underline-offset-4 hover:opacity-70"
                style={{ color: "var(--colors-gray11)" }}
              >
                Colab 6건 전체 펼치기 →
              </button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {COLAB_PATTERNS.map((pattern) => {
                const linked = colabProjects.filter((p) => pattern.slugs.includes(p.slug));
                return (
                  <div
                    key={pattern.id}
                    className="flex flex-col justify-between rounded-xl border p-5"
                    style={{
                      borderColor: "var(--colors-gray6)",
                      backgroundColor: "var(--sheet-bg)",
                    }}
                  >
                    <div>
                      <div
                        className="text-[11px] font-medium"
                        style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                      >
                        {pattern.label}
                      </div>
                      <h3 className="mt-1 text-base font-medium" style={{ color: "var(--colors-gray12)" }}>
                        {pattern.title}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                        {pattern.desc}
                      </p>
                    </div>
                    <ul className="mt-4 space-y-1.5 border-t pt-3" style={{ borderColor: "var(--colors-gray4)" }}>
                      {linked.map((item) => (
                        <li key={item.slug}>
                          <Link
                            href={`/projects/${item.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                            style={{ color: "var(--colors-gray12)" }}
                          >
                            <span>{item.title}</span>
                            <ArrowUpRight className="h-3 w-3 shrink-0" style={{ color: "var(--colors-gray9)" }} />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
