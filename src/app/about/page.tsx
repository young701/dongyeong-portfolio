"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { assetPath, AWARDS, PROFILE } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";
import { ReadingScan } from "@/components/MotionElements";

// 출판 마케터 포트폴리오(archive/index.html)의 About 구조(상단 선언 · 키워드 3줄 · 2단 Profile/Tools · 2단 Career/Awards)를
// 임동영의 실제 정보와 커리어 연대기로 구성했습니다.
const KEYWORDS = [
  "# 시장과 타깃에서 출발하는 문제 정의",
  "# AI 작업 흐름을 직접 도구로 구현하는 실행력",
  "# 결과의 근거와 한계를 함께 검증하는 습관",
];

const CAREER_TIMELINE = [
  { period: "2022 · 2023 · 2026", title: "단국대학교 교내 단우 장학생" },
  { period: "2022", title: "학회 ‘파이’ 활동" },
  { period: "2023.01 ~ 12", title: "대학생 광고 연합동아리 온애드" },
  { period: "2023.03 ~ 현재", title: "도서 블로그 운영" },
  { period: "2025.06 ~ 12", title: "오픈런 아카데미 카피라이터 클래스 수료" },
  { period: "2025 ~ 2026", title: "동기·후배 AI 학습 지원 및 지침서 제작" },
  { period: "2026.08 ~ 현재", title: "하고재비 매거진 공동 운영" },
  { period: "2026.09 ~ 현재", title: "달출판사 서평단" },
  { period: "2026.09 ~ 현재", title: "교수 주도 AI 스터디" },
  { period: "2026.10 ~ 현재", title: "브런치스토리 작가 · 북스타그램 0페이지 운영" },
];

// 공식 브랜드 컬러 SVG 로고 (Gemini · Claude Code · Codex 우선 배치)
const TOOL_LOGOS: Array<[string, string]> = [
  ["gemini-color", "Gemini"],
  ["claude-code", "Claude Code"],
  ["codex", "Codex"],
  ["python-color", "Python"],
  ["typescript-color", "TypeScript"],
  ["react-color", "React"],
  ["nextjs-color", "Next.js"],
  ["fastapi-color", "FastAPI"],
  ["sqlite-color", "SQLite"],
  ["pydantic-color", "Pydantic"],
  ["colab-color", "Colab"],
  ["figma-color", "Figma"],
  ["notion-color", "Notion"],
  ["threejs-color", "Three.js"],
  ["blender-color", "Blender"],
  ["photoshop-color", "Photoshop"],
  ["illustrator-color", "Illustrator"],
];

export default function AboutPage() {
  return (
    <div className="dd-root relative min-h-screen pb-28">
      <Minimap />
      <ReadingScan />

      <div className="dd-container">
        <main className="dd-sheet">
          {/* 1. 상단 헤드라인 */}
          <header className="pb-12">
            <h1
              className="text-3xl font-medium leading-[1.35] tracking-[-0.035em] sm:text-[46px]"
              style={{ color: "var(--colors-gray12)", wordBreak: "keep-all" }}
            >
              기획의 요구를 AI 작업 흐름과 도구로 잇는
              <br />
              임동영입니다.
            </h1>
          </header>

          {/* 2. About 키워드 3줄 (출판 마케터 About .about-intro 구조) */}
          <section
            className="grid gap-6 border-t pt-10 sm:grid-cols-[180px_1fr] sm:gap-12"
            style={{ borderColor: "var(--colors-gray6)" }}
          >
            <h2
              className="text-sm font-medium tracking-tight"
              style={{ color: "var(--colors-gray11)" }}
            >
              About
            </h2>
            <div className="space-y-2.5 text-lg leading-relaxed sm:text-[21px]" style={{ color: "var(--colors-gray12)" }}>
              {KEYWORDS.map((line) => (
                <p key={line} style={{ margin: 0, letterSpacing: "-0.02em" }}>
                  {line}
                </p>
              ))}
            </div>
          </section>

          {/* 3. 2단 프로필 & 도구 (출판 마케터 About .about-profile 구조) */}
          <section
            className="mt-16 grid gap-12 border-t pt-10 sm:grid-cols-[240px_1fr] sm:gap-20"
            style={{ borderColor: "var(--colors-gray6)" }}
          >
            <figure className="m-0">
              <img
                src={assetPath("/assets/profile.webp")}
                alt="임동영 프로필 사진"
                className="h-[220px] w-[220px] rounded-full border object-cover object-center"
                style={{ borderColor: "var(--colors-gray6)" }}
              />
              <figcaption className="mt-5">
                <div className="text-[22px] font-medium" style={{ color: "var(--colors-gray12)" }}>
                  {PROFILE.name}
                </div>
                <div
                  className="mt-1.5 text-xs tracking-[0.06em]"
                  style={{ color: "var(--colors-gray11)" }}
                >
                  LIM DONGYOUNG
                </div>
              </figcaption>
            </figure>

            <div>
              <h2
                className="text-lg font-medium tracking-tight"
                style={{ color: "var(--colors-gray12)" }}
              >
                Profile
              </h2>

              <dl className="mt-6 space-y-5 text-[15px] leading-relaxed">
                <div className="grid grid-cols-[88px_1fr] gap-5">
                  <dt style={{ color: "var(--colors-gray11)" }}>학력</dt>
                  <dd className="m-0" style={{ color: "var(--colors-gray12)" }}>
                    단국대학교 미디어커뮤니케이션학부 (광고홍보전공)
                    <br />
                    <span className="text-sm" style={{ color: "var(--colors-gray11)" }}>
                      2022 입학 · {PROFILE.graduation}
                    </span>
                    <br />
                    부경고등학교 졸업 (2022)
                  </dd>
                </div>

                <div className="grid grid-cols-[88px_1fr] gap-5">
                  <dt style={{ color: "var(--colors-gray11)" }}>생년월일</dt>
                  <dd className="m-0" style={{ color: "var(--colors-gray12)" }}>
                    {PROFILE.birthDate}
                  </dd>
                </div>

                <div className="grid grid-cols-[88px_1fr] gap-5">
                  <dt style={{ color: "var(--colors-gray11)" }}>학점</dt>
                  <dd className="m-0" style={{ color: "var(--colors-gray12)" }}>
                    {PROFILE.gpa}
                  </dd>
                </div>

                <div className="grid grid-cols-[88px_1fr] gap-5">
                  <dt style={{ color: "var(--colors-gray11)" }}>자격</dt>
                  <dd className="m-0" style={{ color: "var(--colors-gray12)" }}>
                    OPIc IH
                    <br />
                    운전면허 1종 대형
                  </dd>
                </div>

                <div className="grid grid-cols-[88px_1fr] gap-5">
                  <dt style={{ color: "var(--colors-gray11)" }}>연락처</dt>
                  <dd className="m-0 flex flex-wrap gap-x-4 gap-y-1" style={{ color: "var(--colors-gray12)" }}>
                    <a href={`mailto:${PROFILE.email}`} className="hover:underline">
                      {PROFILE.email}
                    </a>
                    <a href={`tel:${PROFILE.phone}`} className="hover:underline">
                      {PROFILE.phone}
                    </a>
                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-0.5 hover:underline"
                    >
                      GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </dd>
                </div>
              </dl>

              <h2
                className="mt-12 text-lg font-medium tracking-tight"
                style={{ color: "var(--colors-gray12)" }}
              >
                Tools
              </h2>
              <div className="tool-logo-grid" style={{ marginTop: "20px" }}>
                {TOOL_LOGOS.map(([slug, label]) => (
                  <figure key={slug}>
                    <img src={assetPath(`/assets/tools/${slug}.svg`)} alt={label} />
                    <figcaption>{label}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </section>

          {/* 4. 2단 커리어 연대기 & 수상 (출판 마케터 About .career-layout 구조) */}
          <section
            className="mt-16 grid gap-14 border-t pt-10 sm:grid-cols-[1.45fr_1fr] sm:gap-16"
            style={{ borderColor: "var(--colors-gray6)" }}
          >
            <div>
              <h2
                className="text-lg font-medium tracking-tight"
                style={{ color: "var(--colors-gray12)" }}
              >
                Career
              </h2>
              <ol className="mt-6 list-none space-y-5 p-0">
                {CAREER_TIMELINE.map((item) => (
                  <li
                    key={`${item.period}-${item.title}`}
                    className="grid gap-1.5 text-[15px] leading-relaxed sm:grid-cols-[155px_1fr] sm:gap-5"
                  >
                    <time className="text-[13px]" style={{ color: "var(--colors-gray11)" }}>
                      {item.period}
                    </time>
                    <span style={{ color: "var(--colors-gray12)" }}>{item.title}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2
                className="text-lg font-medium tracking-tight"
                style={{ color: "var(--colors-gray12)" }}
              >
                Awards
              </h2>
              <ul className="mt-6 list-none space-y-7 p-0">
                {AWARDS.map((award) => (
                  <li key={award.title}>
                    <h3
                      className="m-0 text-[17px] font-medium leading-snug"
                      style={{ color: "var(--colors-gray12)" }}
                    >
                      {award.title}
                    </h3>
                    <p className="mt-2 text-[13px]" style={{ color: "var(--colors-gray11)" }}>
                      {award.meta}
                    </p>
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-col gap-2.5 text-sm">
                <Link
                  href="/work"
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:opacity-70"
                  style={{ color: "var(--colors-gray12)" }}
                >
                  <span>Work 전체 활동 보기</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/resume"
                  className="inline-flex items-center gap-1.5 underline underline-offset-4 hover:opacity-70"
                  style={{ color: "var(--colors-gray11)" }}
                >
                  <span>Resume 이력서 · 자기소개서 전문</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
