"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import {
  assetPath,
  AWARDS,
  CAPABILITY_GROUPS,
  PROFILE,
  PROJECTS,
} from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

// About 페이지: Figma 이력서 기준의 깔끔한 이력 요약 (학력 · 수상 · 프로젝트 이력 · 데이터/기획 이력 · 보유 역량)
export default function AboutPage() {
  const coreProjects = PROJECTS.filter((p) => p.tier !== "lab");
  const labProjects = PROJECTS.filter((p) => p.tier === "lab");

  return (
    <div className="dd-root min-h-screen pb-28">
      <Minimap />

      <div className="dd-container">
        <main className="dd-sheet">
          {/* 1. 기본 프로필 */}
          <section
            className="flex flex-col-reverse justify-between gap-8 border-b pb-12 sm:flex-row sm:items-start"
            style={{ borderColor: "var(--colors-gray6)" }}
          >
            <div className="max-w-[600px] space-y-4">
              <div className="t-eyebrow uppercase">
                ABOUT · {PROFILE.context}
              </div>
              <div className="flex flex-wrap items-baseline gap-3">
                <h1 className="t-h1">{PROFILE.name}</h1>
                <span className="t-meta">{PROFILE.birthDate}</span>
              </div>
              <p className="t-lead">
                기획의 요구를 AI 기반 작업 흐름과 작동하는 도구로 구체화합니다.
              </p>
              <div className="t-meta flex flex-wrap gap-x-5 gap-y-1.5 pt-2">
                <span>{PROFILE.email}</span>
                <span>{PROFILE.phone}</span>
                
              </div>
            </div>

            <img
              src={assetPath("/assets/profile.webp")}
              alt="임동영 프로필 사진"
              className="h-[144px] w-[112px] shrink-0 rounded-lg border object-cover"
              style={{ borderColor: "var(--colors-gray6)" }}
            />
          </section>

          {/* 2. 학력사항 */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <div className="t-eyebrow uppercase">01 · EDUCATION</div>
            <h2 className="t-h2 mt-2">학력사항</h2>
            <div
              className="mt-6 flex flex-col justify-between gap-2 border-t pt-6 sm:flex-row sm:items-baseline"
              style={{ borderColor: "var(--colors-gray6)" }}
            >
              <div>
                <h3 className="t-h3">{PROFILE.school}</h3>
                <p className="mt-1.5 text-sm font-semibold" style={{ color: "var(--text-body)" }}>
                  {PROFILE.gpa}
                </p>
              </div>
              <span className="t-meta">{PROFILE.graduation}</span>
            </div>
          </section>

          {/* 3. 수상 이력 */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <div className="t-eyebrow uppercase">02 · AWARDS</div>
            <h2 className="t-h2 mt-2">수상 이력 (2023)</h2>
            <ul className="mt-6 divide-y border-t" style={{ borderColor: "var(--colors-gray6)" }}>
              {AWARDS.map((award) => (
                <li
                  key={award.title}
                  className="flex flex-col justify-between gap-1.5 py-5 sm:flex-row sm:items-baseline"
                  style={{ borderColor: "var(--colors-gray6)" }}
                >
                  <span className="text-base font-bold" style={{ color: "var(--colors-gray12)" }}>
                    {award.title}
                  </span>
                  <span className="t-meta">{award.meta}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* 4. 주요 프로젝트 이력 */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="t-eyebrow uppercase">03 · PROJECTS</div>
                <h2 className="t-h2 mt-2">주요 프로젝트 이력</h2>
              </div>
              <Link
                href="/work"
                className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4 hover:opacity-70"
                style={{ color: "var(--colors-gray11)" }}
              >
                <span>Work</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <ul className="mt-6 divide-y border-t" style={{ borderColor: "var(--colors-gray6)" }}>
              {coreProjects.map((project) => (
                <li
                  key={project.slug}
                  className="py-6"
                  style={{ borderColor: "var(--colors-gray6)" }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={project.href && !project.external ? project.href : `/projects/${project.slug}`}
                      className="t-h3 inline-flex items-center gap-1.5 hover:underline"
                    >
                      <span>{project.title}</span>
                      <ArrowUpRight className="h-4 w-4" style={{ color: "var(--colors-gray9)" }} />
                    </Link>
                    <span className="t-meta">
                      {project.category} · {project.year}
                    </span>
                  </div>
                  <p className="t-body mt-2 max-w-[700px]">{project.oneLiner}</p>
                  <p className="t-meta mt-2">{project.tags.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. 데이터 분석 · 기획 프로젝트 (Google Colab) */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <div className="t-eyebrow uppercase">04 · DATA &amp; AUTOMATION (COLAB)</div>
            <h2 className="t-h2 mt-2">데이터 분석 · 기획 이력</h2>
            <ul className="mt-6 divide-y border-t" style={{ borderColor: "var(--colors-gray6)" }}>
              {labProjects.map((project) => (
                <li
                  key={project.slug}
                  className="py-5"
                  style={{ borderColor: "var(--colors-gray6)" }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-base font-bold hover:underline"
                      style={{ color: "var(--colors-gray12)" }}
                    >
                      {project.title}
                    </Link>
                    <span className="t-meta">{project.tags.join(" · ")}</span>
                  </div>
                  <p className="t-body mt-1.5 max-w-[700px] text-[15px]">{project.oneLiner}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* 6. 보유 역량 */}
          <section className="my-16">
            <h2 className="t-h2">3D &amp; Blender</h2>
            <div className="mt-4 flex flex-wrap gap-5 underline">
              <a href={assetPath("/apps/blender/index.html?model=wonologue")}>원의독백 ↗</a>
              <a href={assetPath("/apps/blender/index.html?model=open-book")}>Open Book ↗</a>
            </div>
            <figure className="mt-6"><img className="w-full rounded-xl" src={assetPath("/assets/wonologue-blender-full-v1.png")} alt="원의독백 완성형 모델과 오른쪽 속성 패널을 포함한 Blender 전체 화면"/><figcaption className="t-meta mt-2">원의독백 · Front / Spine / Back</figcaption></figure>
            <figure className="mt-6"><img className="w-full rounded-xl" src={assetPath("/assets/open-book-blender-full-v1.png")} alt="페이지가 펼쳐진 책 모델과 오른쪽 도구 패널을 포함한 Blender 전체 화면"/><figcaption className="t-meta mt-2">Open Book · Page Curl</figcaption></figure>
          </section>
          <section id="capabilities" style={{ marginTop: "var(--section-gap)" }}>
            <div className="t-eyebrow uppercase">05 · CAPABILITIES</div>
            <h2 className="t-h2 mt-2">Tools</h2>
            <div className="tool-logo-grid">{["figma", "threedotjs", "googlegemini", "nextdotjs", "openai", "python", "notion", "googlecolab", "fastapi", "sqlite", "pydantic", "blender", "google", "typescript", "photoshop", "anthropic", "illustrator", "react"].map(name=><figure key={name}><img src={assetPath(`/assets/tools/${name}.svg`)} alt={name} /><figcaption>{({python:"Python",typescript:"TypeScript",react:"React",nextdotjs:"Next.js",threedotjs:"Three.js",blender:"Blender",figma:"Figma",notion:"Notion",sqlite:"SQLite",googlecolab:"Colab",google:"Google",fastapi:"FastAPI",anthropic:"Anthropic",googlegemini:"Gemini",pydantic:"Pydantic",photoshop:"Photoshop",illustrator:"Illustrator",openai:"OpenAI"} as Record<string,string>)[name] || name}</figcaption></figure>)}</div>
            <div className="mt-6 divide-y border-t" style={{ borderColor: "var(--colors-gray6)" }}>
              {CAPABILITY_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="py-6"
                  style={{ borderColor: "var(--colors-gray6)" }}
                >
                  <h3 className="t-h3">{group.title}</h3>
                  {!group.title.startsWith("3D") && <img className="mt-4 w-full rounded-xl" src={assetPath(`/assets/illustrations/${group.title.startsWith("AI") ? "ai" : group.title.startsWith("Build") ? "data" : "design"}-glass-v1.png`)} alt={`${group.title} 콘셉트 이미지`} loading="lazy" />}
                  <p className="t-body mt-2 max-w-[700px]">{group.desc}</p>
                  <p className="t-meta mt-2.5">{group.items.join(" · ")}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 flex flex-wrap gap-3">
              <Link
                href="/work"
                className="inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-bold transition-opacity hover:opacity-85"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
              >
                <span>Work 전체 보기 ({PROJECTS.length}건)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/resume"
                className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-xs font-bold transition-opacity hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <span>이력서 · 자기소개서 전문</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
