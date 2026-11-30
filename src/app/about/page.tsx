"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Plus, Printer } from "lucide-react";
import { assetPath, CAPABILITY_GROUPS, NOTES, PROFILE, PROJECTS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

const PRINCIPLE_WALL = [
  {
    name: "BLENDER MCP & 3D",
    role: "3D MODELING · MULTI-TOOL",
    quote: "Blender MCP를 연결해 3D 모델링과 씬 구성을 제어하고, Three.js·Figma·코딩 에이전트까지 다양한 툴을 하나의 AX 흐름으로 엮습니다.",
  },
  {
    name: "AX에 대한 이해",
    role: "HUMAN IN THE LOOP",
    quote: "저는 AX를 업무와 학습에 AI를 적용하면서, 맡길 작업과 사람이 확인할 지점을 분명히 정하는 일로 이해합니다.",
  },
  {
    name: "역분석 → 재구축",
    role: "REVERSE ENGINEERING",
    quote: "좋은 레퍼런스를 눈으로만 보지 않고 코드와 수식 단위로 분해해 이해한 뒤, 내 목적에 맞는 독립 앱과 3D 인터랙션으로 재구축합니다.",
  },
  {
    name: "동기·후배 지원",
    role: "WORKFLOW & GUIDE",
    quote: "과제와 시험을 준비하는 동기와 후배에게 작업 흐름을 설명하고, AI에게 제공할 지침서를 작성해 스스로 결과를 검토하도록 도왔습니다.",
  },
  {
    name: "원문과 설명 분리",
    role: "LEARNING MATERIAL",
    quote: "수업 교안과 녹취를 바탕으로 원문 정리와 AI 보충 설명을 분리하고, 출처와 미확인 항목을 따로 남겼습니다.",
  },
];

const SUPPORT_STEPS = [
  { step: "01", title: "목적·상황 듣기", desc: "학습자가 만들려는 결과, 이미 시도한 작업, 예상과 달랐던 부분을 먼저 듣겠습니다." },
  { step: "02", title: "작은 단계로 나누기", desc: "입력 자료와 실행할 작업, 단계별로 확인할 출력을 구체적으로 정리하겠습니다." },
  { step: "03", title: "함께 확인하기", desc: "작업이 멈춘 지점을 살피고, 원자료와 AI 결과를 나란히 비교하겠습니다." },
  { step: "04", title: "다음 행동 남기기", desc: "학습자가 다음 할 일을 자신의 말로 정리하도록 돕고 반복 질문을 참고 자료로 남기겠습니다." },
];

const FAQS = [
  {
    q: "비전공자로서 어떤 도구와 역량까지 다룰 수 있나요?",
    a: "Python·FastAPI·Next.js·Three.js 기반 웹·앱 구현은 물론, Blender MCP를 연결한 3D 모델링 워크플로우, Figma·Photoshop 디자인 툴, Google Colab 데이터 파이프라인까지 목적에 맞게 연결해 다룹니다.",
  },
  {
    q: "왜 모두의연구소 AX 보조강사에 지원하나요?",
    a: "기획 문제를 AI 작업 흐름과 도구로 구현하고 주변 동료에게 지침서를 나누어 온 경험을 교육 현장으로 확장해, 학습자가 막힌 지점을 함께 풀고 결과를 스스로 검토하도록 돕고 싶습니다.",
  },
  {
    q: "실제 만든 결과물은 어디서 볼 수 있나요?",
    a: "Work 섹션에서 매거진 AI 분석 대시보드, 3D 서평 포트폴리오, Brewit 앱, Gemini 해커톤 슬롯머신(실제 배포), Colab 파이프라인 등 12건의 작업을 모두 확인하실 수 있습니다.",
  },
];

// About 페이지: 스터디 준비자료를 제거하고, 이력서 전체 + Blender MCP/멀티 툴 역량 + 역분석·재구축 메서드를 통합했습니다.
export default function AboutPage() {
  const [expanded, setExpanded] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const scanRef = useRef<HTMLDivElement>(null);

  const featuredProjects = PROJECTS.slice(0, 4);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / docH));
      const y = 212 + ratio * Math.min(340, window.innerHeight * 0.48);
      if (scanRef.current) {
        scanRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      }
      raf = 0;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="dd-root relative min-h-screen pb-32">
      <Minimap />

      {/* 주황 1px 스캔라인 */}
      <div
        ref={scanRef}
        className="print-hide pointer-events-none fixed inset-x-0 top-0 z-30 will-change-transform"
        style={{ transform: "translate3d(0, 212px, 0)" }}
      >
        <div className="relative flex w-full items-center">
          <span className="ml-2 text-[9px] leading-none" style={{ color: "var(--accent-text)" }} aria-hidden="true">
            ▶
          </span>
          <div className="h-px flex-1" style={{ backgroundColor: "var(--orange2)" }} />
        </div>
        <div className="mx-auto flex max-w-[1200px] justify-end px-6 sm:px-10">
          <button
            type="button"
            onClick={() => window.print()}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] uppercase transition-opacity hover:opacity-85"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)", fontFamily: "var(--fonts-mono)" }}
          >
            <Printer className="h-3 w-3" />
            <span>PRINT RESUME</span>
          </button>
        </div>
      </div>

      {/* 왼쪽 세로 눈금자 */}
      <aside
        aria-hidden="true"
        className="dd-ruler pointer-events-none fixed left-5 top-[224px] z-20 hidden flex-col gap-[7px] lg:flex"
      >
        {Array.from({ length: 42 }).map((_, idx) => {
          const isMajor = idx % 6 === 5;
          return (
            <span
              key={idx}
              className="block h-px"
              style={{
                width: isMajor ? "28px" : "18px",
                backgroundColor: isMajor ? "var(--colors-gray12)" : "var(--colors-gray9)",
                opacity: isMajor ? 0.85 : 0.45,
              }}
            />
          );
        })}
      </aside>

      <div className="dd-container">
        <main className="dd-sheet">
          {/* 1. 상단 2열 스위스 헤더 + 이력서 프로필 */}
          <section>
            <header className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <Link
                  href="/"
                  aria-label="Index로 돌아가기"
                  className="mt-1.5 inline-block h-5 w-5 rounded-full transition-transform hover:scale-110"
                  style={{ backgroundColor: "var(--orange2)" }}
                />
              </div>

              <nav
                aria-label="주요 섹션 이동"
                className="flex flex-col items-start gap-1 text-[20px] font-medium leading-[32px]"
                style={{ color: "var(--colors-gray12)" }}
              >
                <a href="#resume" className="hover:opacity-55">이력서 (Resume)</a>
                <a href="#capabilities" className="hover:opacity-55">3D · MCP · 툴 역량</a>
                <Link href="/work" className="hover:opacity-55">Work ({PROJECTS.length})</Link>
                <Link href="/contact" className="hover:opacity-55">Contact</Link>
                <Link href="/" className="hover:opacity-55">← Index</Link>
              </nav>
            </header>

            <div
              id="resume"
              className="mt-20 flex flex-col-reverse justify-between gap-8 border-t pt-12 sm:flex-row sm:items-start"
              style={{ borderColor: "var(--colors-gray12)" }}
            >
              <div className="space-y-3">
                <div className="text-xs" style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}>
                  ABOUT &amp; RESUME · {PROFILE.context}
                </div>
                <h1 className="text-3xl font-medium tracking-tight sm:text-5xl" style={{ color: "var(--colors-gray12)" }}>
                  {PROFILE.name}
                </h1>
                <p className="text-lg font-medium" style={{ color: "var(--colors-gray11)" }}>
                  AI 도구와 3D·멀티 툴 워크플로우를 만들고, 활용 과정을 설명합니다.
                </p>
                <dl
                  className="grid grid-cols-1 gap-1 pt-2 text-xs sm:grid-cols-2 sm:gap-x-6"
                  style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                >
                  <div>학력 · {PROFILE.school}</div>
                  <div>졸업 예정 · {PROFILE.graduation}</div>
                  <div>학점 · {PROFILE.gpa}</div>
                  <div>이메일 · {PROFILE.email}</div>
                  <div>연락처 · {PROFILE.phone}</div>
                  <div>생년월일 · {PROFILE.birthDate}</div>
                </dl>
              </div>

              <img
                src={assetPath("/assets/profile.webp")}
                alt="임동영 프로필 사진"
                className="h-[150px] w-[116px] shrink-0 rounded-md border object-cover"
                style={{ borderColor: "var(--colors-gray6)" }}
              />
            </div>

            <div className="dd-body-text mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2">
              <p>
                광고홍보전공에서 배운 시장·타깃 이해를 바탕으로, 기획에 필요한 AI 도구와 앱,
                데이터 파이프라인을 직접 기획·제작합니다.
              </p>
              <p>
                <strong>Blender MCP</strong>를 연결한 3D 모델링부터 <strong>Three.js</strong>,{" "}
                <strong>Next.js</strong>, <strong>Python</strong>, <strong>Figma</strong>까지
                다양한 툴을 AI 에이전트와 엮어 실행하는 확장 역량을 갖추고 있습니다.
              </p>
            </div>
          </section>

          {/* 2. 3D · MCP · 멀티 툴 역량 (스터디 준비자료를 대체하는 핵심 차별화 섹션) */}
          <section id="capabilities" style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              3D · Blender MCP &amp; 멀티 툴 역량
            </h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {CAPABILITY_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="rounded-xl border p-6"
                  style={{
                    borderColor: "var(--colors-gray6)",
                    backgroundColor: "var(--colors-gray2)",
                  }}
                >
                  <div
                    className="text-xs uppercase tracking-wider"
                    style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                  >
                    {group.title}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {group.desc}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {group.items.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border px-2.5 py-0.5 text-[11px]"
                        style={{
                          borderColor: "var(--colors-gray6)",
                          backgroundColor: "var(--sheet-bg)",
                          color: "var(--colors-gray12)",
                          fontFamily: "var(--fonts-mono)",
                        }}
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 3. 이력서 · 대표 AX 프로젝트 요약 */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="dd-section-title">
                <span className="dd-section-indicator" aria-hidden="true" />
                대표 프로젝트
              </h2>
              <Link href="/work" className="text-sm underline underline-offset-4" style={{ color: "var(--colors-gray11)" }}>
                Work에서 전체 {PROJECTS.length}건 보기 →
              </Link>
            </div>

            <div className="mt-8 divide-y" style={{ borderColor: "var(--colors-gray6)" }}>
              {featuredProjects.map((p) => (
                <div key={p.slug} className="py-5" style={{ borderColor: "var(--colors-gray6)" }}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={p.href && !p.external ? p.href : `/projects/${p.slug}`}
                      className="inline-flex items-center gap-1 text-lg font-medium hover:underline"
                      style={{ color: "var(--colors-gray12)" }}
                    >
                      <span>{p.title}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                    <span className="text-xs" style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}>
                      {p.category}
                    </span>
                  </div>
                  <p className="mt-2 text-base leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {p.summary}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 4. 전공 협업 · 팀 수상 */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              전공 협업 · 팀 수상 (2023)
            </h2>
            <ul className="mt-6 divide-y" style={{ borderColor: "var(--colors-gray6)" }}>
              {[
                { title: "더:단백 IMC 콘텐츠 경쟁 PT 대상", meta: "빙그레 · 2023 · 팀 수상" },
                { title: "마보 경쟁 PT 우수상", meta: "마보 · 2023 · 팀 수상" },
                { title: "MEDI CHECK 경쟁 PT 장려상", meta: "한국건강관리협회 · 2023 · 팀 수상" },
              ].map((award) => (
                <li
                  key={award.title}
                  className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline"
                  style={{ borderColor: "var(--colors-gray6)" }}
                >
                  <span className="text-base font-medium" style={{ color: "var(--colors-gray12)" }}>
                    {award.title}
                  </span>
                  <span className="text-xs" style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}>
                    {award.meta}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* 5. 블러-포커스 원칙 월 */}
          <section
            className="relative flex flex-col items-center"
            style={{ marginTop: "var(--section-gap)" }}
          >
            <div
              className="dd-testimonials w-full"
              style={{ maxHeight: expanded ? "2400px" : "8lh" }}
            >
              {PRINCIPLE_WALL.map((item) => (
                <span key={item.name}>
                  <a href="#plan">
                    {item.quote}
                    <span className="dd-testimonial-meta">
                      <span style={{ color: "var(--accent-text)" }}>{item.name}</span>
                      <span style={{ marginLeft: "6ch", color: "var(--colors-gray11)" }}>
                        {item.role}
                      </span>
                    </span>
                  </a>{" "}
                </span>
              ))}
              {!expanded && (
                <div
                  data-fade="true"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 transition-opacity duration-150"
                  style={{
                    background: "linear-gradient(to bottom, transparent, var(--sheet-bg) 92%)",
                  }}
                />
              )}
            </div>
            <button
              type="button"
              onClick={() => setExpanded((p) => !p)}
              className="mt-5 text-sm font-medium transition-opacity hover:opacity-65"
              style={{ color: "var(--colors-gray11)" }}
            >
              {expanded ? "접기 ⌃" : "전체 보기 ⌄"}
            </button>
          </section>

          {/* 6. 보조강사 4단계 실습 지원 계획 */}
          <section id="plan" style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              보조강사 4단계 실습 지원 계획
            </h2>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {SUPPORT_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-xl border p-6"
                  style={{
                    borderColor: "var(--colors-gray6)",
                    backgroundColor: "var(--colors-gray2)",
                  }}
                >
                  <div className="text-xs" style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}>
                    STEP {item.step}
                  </div>
                  <h3 className="mt-2 text-lg font-medium" style={{ color: "var(--colors-gray12)" }}>
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/notes"
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <span>AX 메서드 · 노트 {NOTES.length}편 보기</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/resume"
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <span>이력서·자기소개서 전문 보기</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </section>

          {/* 7. FAQ */}
          <section style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              FAQ
            </h2>
            <div className="mt-8 divide-y" style={{ borderColor: "var(--colors-gray6)" }}>
              {FAQS.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="dd-faq-item py-5"
                    data-open={isOpen ? "true" : "false"}
                    style={{ borderColor: "var(--colors-gray6)" }}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="text-lg font-medium sm:text-xl" style={{ color: "var(--colors-gray12)" }}>
                        {item.q}
                      </span>
                      <Plus className="dd-faq-icon h-5 w-5 shrink-0" style={{ color: "var(--colors-gray11)" }} />
                    </button>
                    <div className="dd-faq-panel">
                      <div className="overflow-hidden">
                        <p className="dd-faq-answer pt-3 text-base leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
