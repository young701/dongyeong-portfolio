"use client";

import Link from "next/link";
import { ArrowUpRight, Printer } from "lucide-react";
import { CAPABILITY_GROUPS, PROFILE, PROJECTS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

// 지금 사이트의 다크/라이트 디자인 시스템과 최신 콘텐츠(Brewit 앱·3D 서평·Blender MCP·Colab 6건, 스터디 준비자료 제외)에 100% 맞춘 웹 이력서입니다.
export default function ResumePage() {
  const coreApps = PROJECTS.slice(0, 7);
  const colabPipelines = PROJECTS.slice(7);

  return (
    <div className="min-h-screen pb-32 pt-36" style={{ backgroundColor: "var(--sheet-bg)" }}>
      <Minimap />

      <main className="mx-auto max-w-[780px] px-6">
        {/* 상단 액션 바 (인쇄 시 자동 숨김) */}
        <div
          className="print-hide mb-10 flex items-center justify-between text-xs"
          style={{ color: "var(--colors-gray11)" }}
        >
          <Link href="/" className="underline-offset-4 hover:underline">
            ← Index
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-medium transition-opacity hover:opacity-75"
            style={{
              borderColor: "var(--colors-gray6)",
              backgroundColor: "var(--colors-gray2)",
              color: "var(--colors-gray12)",
            }}
          >
            <Printer className="h-3.5 w-3.5" />
            <span>인쇄 / PDF 저장</span>
          </button>
        </div>

        {/* 1. 프로필 헤더 */}
        <header
          className="flex flex-col-reverse justify-between gap-6 border-b pb-8 sm:flex-row sm:items-start"
          style={{ borderColor: "var(--colors-gray12)" }}
        >
          <div className="space-y-2.5">
            <div
              className="text-xs uppercase tracking-wider"
              style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
            >
              RESUME · {PROFILE.context}
            </div>
            <h1
              className="text-3xl font-medium tracking-tight sm:text-4xl"
              style={{ color: "var(--colors-gray12)" }}
            >
              {PROFILE.name}
            </h1>
            <p className="text-sm font-medium" style={{ color: "var(--colors-gray11)" }}>
              AI 도구와 3D·멀티 툴 워크플로우를 만들고, 활용 과정을 설명합니다.
            </p>
            <div
              className="grid grid-cols-1 gap-1 pt-2 text-xs sm:grid-cols-2 sm:gap-x-6"
              style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
            >
              <div>Email · {PROFILE.email}</div>
              <div>Birth · 2003.05.22</div>
              <div>Major · 단국대 광고홍보전공</div>
              <div>Grad · 2028.02 예정</div>
            </div>
          </div>

          <img
            src="/assets/profile.webp"
            alt="임동영 프로필 사진"
            className="h-[135px] w-[105px] shrink-0 rounded-sm border object-cover"
            style={{ borderColor: "var(--colors-gray6)" }}
          />
        </header>

        {/* 2. 학력사항 */}
        <section className="border-b py-7" style={{ borderColor: "var(--colors-gray6)" }}>
          <h2
            className="mb-3 text-xs uppercase tracking-wider"
            style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
          >
            학력사항
          </h2>
          <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-baseline">
            <span className="text-base font-medium" style={{ color: "var(--colors-gray12)" }}>
              {PROFILE.school}
            </span>
            <span
              className="text-xs"
              style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
            >
              재학 중 · 2028.02 졸업 예정
            </span>
          </div>
        </section>

        {/* 3. 핵심 역량 (Blender MCP · 3D · AI 에이전트 · 디자인) */}
        <section className="border-b py-7" style={{ borderColor: "var(--colors-gray6)" }}>
          <h2
            className="mb-4 text-xs uppercase tracking-wider"
            style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
          >
            핵심 역량 · 3D · Blender MCP &amp; 멀티 툴
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {CAPABILITY_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1">
                <div className="text-sm font-medium" style={{ color: "var(--colors-gray12)" }}>
                  {group.title}
                </div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                  {group.items.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. 직접 기획·제작한 AX 도구 & 앱 (7건) */}
        <section className="border-b py-7" style={{ borderColor: "var(--colors-gray6)" }}>
          <div className="mb-5 flex items-baseline justify-between">
            <h2
              className="text-xs uppercase tracking-wider"
              style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
            >
              직접 기획·제작한 AX 도구 &amp; 앱 ({coreApps.length})
            </h2>
            <Link
              href="/work"
              className="print-hide text-xs underline underline-offset-4"
              style={{ color: "var(--colors-gray11)" }}
            >
              Work에서 자세히 보기 →
            </Link>
          </div>

          <div className="space-y-5">
            {coreApps.map((p) => (
              <div key={p.slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link
                    href={p.href && !p.external ? p.href : `/projects/${p.slug}`}
                    className="inline-flex items-center gap-1 text-[15px] font-medium hover:underline"
                    style={{ color: "var(--colors-gray12)" }}
                  >
                    <span>{p.title}</span>
                    <ArrowUpRight className="print-hide h-3.5 w-3.5" />
                  </Link>
                  <span
                    className="text-xs"
                    style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                  >
                    {p.category}
                  </span>
                </div>
                <p className="mt-1 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                  {p.summary}
                </p>
                <div
                  className="mt-1 text-[11px]"
                  style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
                >
                  {p.tags.join(" · ")}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. 데이터 분석 · 기획 파이프라인 (Google Colab, 5건) */}
        <section className="border-b py-7" style={{ borderColor: "var(--colors-gray6)" }}>
          <h2
            className="mb-5 text-xs uppercase tracking-wider"
            style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
          >
            데이터 분석 · 기획 파이프라인 (Google Colab)
          </h2>

          <div className="space-y-4">
            {colabPipelines.map((p) => (
              <div key={p.slug}>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <Link
                    href={`/projects/${p.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-medium hover:underline"
                    style={{ color: "var(--colors-gray12)" }}
                  >
                    <span>{p.title}</span>
                    <ArrowUpRight className="print-hide h-3.5 w-3.5" />
                  </Link>
                  <span
                    className="text-xs"
                    style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                  >
                    {p.category}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                  {p.summary}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 6. 학습 지원 활동 & 팀 수상 */}
        <section
          className="grid gap-8 border-b py-7 sm:grid-cols-2"
          style={{ borderColor: "var(--colors-gray6)" }}
        >
          <div>
            <h2
              className="mb-4 text-xs uppercase tracking-wider"
              style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
            >
              학습 지원 및 확장 활동
            </h2>
            <ul className="space-y-3 text-xs leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
              <li>
                <strong className="font-medium" style={{ color: "var(--colors-gray12)" }}>
                  동기·후배 과제 지침서 지원
                </strong>{" "}
                — 작업 순서를 설명하고 AI용 지침서를 작성해 스스로 결과를 검토하도록 지원.
              </li>
              <li>
                <strong className="font-medium" style={{ color: "var(--colors-gray12)" }}>
                  원문·설명 분리 개인 학습자료
                </strong>{" "}
                — 교안·녹취의 원문과 AI 보충 설명을 분리하고 미확인 항목을 명시하는 지침 구성.
              </li>
              <li>
                <strong className="font-medium" style={{ color: "var(--colors-gray12)" }}>
                  역분석 → 재구축 학습
                </strong>{" "}
                — 3D WebGL 갤러리와 모션 인터페이스를 코드 단위로 분석해 독립 앱으로 구현.
              </li>
            </ul>
          </div>

          <div>
            <h2
              className="mb-4 text-xs uppercase tracking-wider"
              style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
            >
              전공 협업 · 팀 수상 (2023)
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <div className="font-medium" style={{ color: "var(--colors-gray12)" }}>
                  더:단백 IMC 콘텐츠 경쟁 PT 대상
                </div>
                <div className="text-xs" style={{ color: "var(--colors-gray11)" }}>
                  빙그레 · 팀 수상
                </div>
              </li>
              <li>
                <div className="font-medium" style={{ color: "var(--colors-gray12)" }}>
                  마보 경쟁 PT 우수상
                </div>
                <div className="text-xs" style={{ color: "var(--colors-gray11)" }}>
                  마보 · 팀 수상
                </div>
              </li>
              <li>
                <div className="font-medium" style={{ color: "var(--colors-gray12)" }}>
                  MEDI CHECK 경쟁 PT 장려상
                </div>
                <div className="text-xs" style={{ color: "var(--colors-gray11)" }}>
                  한국건강관리협회 · 팀 수상
                </div>
              </li>
            </ul>
          </div>
        </section>

        {/* 7. 지원동기 요약 */}
        <section className="py-7">
          <h2
            className="mb-3 text-xs uppercase tracking-wider"
            style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
          >
            지원동기 및 기여 계획
          </h2>
          <p className="text-sm leading-7" style={{ color: "var(--colors-gray11)" }}>
            광고홍보 전공 수업에서 AI로 시장과 타깃을 분석한 뒤, 기획에 필요한 도구와 앱을 직접
            만들고 Blender MCP·Figma·코딩 에이전트 등 다양한 툴을 엮는 AX 역량을 키워 왔습니다.
            보조강사로서 학습자가 시도한 과정과 막힌 지점을 먼저 듣고, 실습을 실행 가능한 작은
            단계로 나누며, 원자료와 AI 결과를 스스로 비교·검토하도록 돕겠습니다.
          </p>
          <p className="mt-4 text-xs leading-relaxed" style={{ color: "var(--colors-gray9)" }}>
            확인 범위: 개인 구현 경험, 수업 기반 분석 과제, 향후 보조강사 적용 계획을 구분해
            기재했으며, 미측정 콘텐츠 성과나 유급 강의 경력은 포함하지 않았습니다.
          </p>
        </section>
      </main>
    </div>
  );
}
