"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Plus } from "lucide-react";
import { Minimap } from "@/components/Minimap";
import { assetPath } from "@/data/dongyeong";

const STACK_CARDS = ["Python", "FastAPI", "Apify", "Gemini", "SQLite"];

// 오직 매거진 AI 분석 대시보드 코드에서 내린 실제 설계 판단 4가지만 담습니다.
const DASHBOARD_DECISIONS = [
  {
    name: "자료 조회 · 수집 분리",
    role: "APP.PY · /API/ANALYZE",
    quote: "기존 저장 자료 조회와 Apify 새 수집 요청을 분리하고, 외부 요청 오류(HTTPException)가 발생해도 기존 자료가 있으면 반환하도록 구성했습니다.",
  },
  {
    name: "별도 AI 분석 · 저장",
    role: "STORE.PY · ACCOUNTS / AI_SAVED",
    quote: "AI 분석은 자료 조회와 별도로 요청하며, 수집한 계정 자료(accounts)와 AI 분석 결과(ai_saved)를 분리 보관해 언제든 다시 읽고 비교할 수 있습니다.",
  },
  {
    name: "비공개 좋아요 제외",
    role: "APP.PY · _POST_ENGAGEMENT",
    quote: "비공개 좋아요는 확인할 수 없는 값이므로 0으로 채우지 않고 참여율 계산에서 제외했으며, 평균과 중앙값을 함께 표시해 이상치 왜곡을 막았습니다.",
  },
  {
    name: "브랜드 문체 지침 주입",
    role: "GEMINI.PY · BRAND GUIDE",
    quote: "AI 분석 요청 시 매거진의 주제와 문체 지침을 함께 전달해, 참고 계정의 제목 구조를 브랜드 말투에 맞게 변형하는 제안을 받아볼 수 있습니다.",
  },
];

const UNITS = [
  {
    name: "01 · 자료 수집",
    description: "기존 저장 자료를 우선 조회하고, 필요할 때만 Apify로 새 게시물을 갱신합니다.",
    items: [
      "저장된 계정 자료(accounts) 우선 재조회",
      "사용자 요청 시 Apify 외부 수집 트리거",
      "외부 요청 오류(HTTPException) 시 기존 자료 반환",
      "SQLite 로컬 데이터베이스 분리 저장",
    ],
  },
  {
    name: "02 · AI 분석",
    description: "브랜드 맥락과 문체 지침을 Gemini에 전달하고, 분석 결과를 저장해 다시 읽습니다.",
    items: [
      "자료 조회와 분리된 별도 AI 분석 요청",
      "브랜드 기본 지침(gemini.py) 자동 주입",
      "참고 계정 제목 구조 → 브랜드 말투 변환 제안",
      "저장된 AI 분석 결과(ai_saved) 재열람 및 비교",
    ],
  },
  {
    name: "03 · 지표 검토",
    description: "수치 왜곡을 막는 계산 기준을 세우고, 최종 기획 결정은 사람이 내립니다.",
    items: [
      "비공개 좋아요 0 처리 금지(참여율 계산 제외)",
      "평균과 중앙값 동시 표기로 전형적 반응 파악",
      "원자료 · 지표 · AI 해설 나란히 대조",
      "만료 이미지 및 수집 시점 차이 명시",
    ],
  },
];

const FAQS = [
  {
    q: "왜 새 수집과 기존 자료 조회를 분리했나요?",
    a: "매번 외부 수집(Apify)을 다시 돌리면 대기 시간과 호출 비용이 늘어나고 외부 오류 시 화면이 비게 됩니다. 저장된 자료를 먼저 읽고 필요할 때만 갱신하도록 분리했습니다.",
  },
  {
    q: "평균 외에 중앙값을 함께 표시한 이유는 무엇인가요?",
    a: "특정 게시물 1~2건이 비정상적으로 높은 반응을 얻으면 평균이 크게 올라갑니다. 중앙값을 함께 두어 계정의 일반적인 반응 수준을 왜곡 없이 비교할 수 있게 했습니다.",
  },
  {
    q: "화면 속 참고 계정의 수치는 무엇을 의미하나요?",
    a: "참고 계정의 과거 수집 자료이며 지원자 개인의 콘텐츠 성과가 아닙니다. 수집 시점과 이미지 주소 유효기간에 따라 현재 자료와 차이가 있을 수 있습니다.",
  },
];

// 매거진 AI 분석 대시보드 전용 케이스 스터디 페이지 (대시보드와 무관한 내용 전부 제거)
export default function DashboardShowcasePage() {
  const [expandedWall, setExpandedWall] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [activeUnit, setActiveUnit] = useState(0);
  const scanRef = useRef<HTMLDivElement>(null);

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

      {/* 화면 가로지르는 1px 주황 스캔라인 */}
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
          <Link
            href="/work"
            className="pointer-events-auto inline-block px-3 py-1.5 text-[10px] font-medium tracking-[0.12em] uppercase transition-opacity hover:opacity-85"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)", fontFamily: "var(--fonts-mono)" }}
          >
            ALL WORK
          </Link>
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
          {/* SECTION 1: 2열 스위스 헤더 + 대시보드 문제 정의 + 실제 화면 */}
          <section>
            <header className="grid grid-cols-1 gap-8 sm:grid-cols-2">
              <div>
                <Link
                  href="/work"
                  aria-label="Work 목록으로 돌아가기"
                  title="Work 목록으로 돌아가기"
                  className="mt-1.5 inline-block h-5 w-5 rounded-full transition-transform hover:scale-110"
                  style={{ backgroundColor: "var(--orange2)" }}
                />
              </div>

              <nav
                aria-label="대시보드 상세 목차"
                className="flex flex-col items-start gap-1 text-[20px] font-medium leading-[32px]"
                style={{ color: "var(--colors-gray12)" }}
              >
                <a href="#architecture" className="hover:opacity-55">Architecture</a>
                <a href="#decisions" className="hover:opacity-55">Decisions</a>
                <a href="#structure" className="hover:opacity-55">Flow (3 Steps)</a>
                <a href="#scope" className="hover:opacity-55">Scope &amp; FAQ</a>
                <Link href="/work" className="hover:opacity-55">← Work</Link>
              </nav>
            </header>

            <div className="dd-body-text mt-24 grid grid-cols-1 gap-8 sm:mt-28 sm:grid-cols-2">
              <p>
                콘텐츠를 기획할 때마다 참고 매거진의 게시물과 반응을 수작업으로 훑고 비교하는
                반복 조사를 한곳에 모으고 싶었습니다.
              </p>
              <p>
                <strong>매거진 AI 분석 대시보드</strong>는 게시물 수집, 지표 비교, Gemini AI
                분석, 저장 자료 재조회를 연결한 <strong>개인 기획·제작 도구</strong>입니다.
              </p>
            </div>

            <div className="mt-16">
              <a
                href={assetPath("/assets/dashboard.webp")}
                target="_blank"
                rel="noopener noreferrer"
                className="block overflow-hidden border"
                style={{
                  borderRadius: "var(--media-radius)",
                  borderColor: "var(--colors-gray6)",
                  backgroundColor: "var(--colors-gray2)",
                }}
              >
                <img
                  src={assetPath("/assets/dashboard.webp")}
                  alt="매거진 AI 분석 대시보드 실제 작업 화면"
                  className="block w-full"
                />
              </a>
              <p className="mt-4 text-center text-sm" style={{ color: "var(--colors-gray11)" }}>
                매거진 AI 분석 대시보드의 실제 작업 화면 (클릭하여 원본 크게 보기)
              </p>
            </div>
          </section>

          {/* SECTION 2: Architecture & 실제 사용 스택 5개 */}
          <section id="architecture" style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              Architecture
            </h2>

            <div className="dd-body-text mt-8 space-y-6">
              <p>
                <strong>app.py</strong>에서 계정 자료 조회·수집(`/api/analyze`)과 참여율 계산
                (`_post_engagement`)을 처리하고, <strong>store.py</strong>에서 계정 원자료
                (`accounts`)와 AI 분석 결과(`ai_saved`)를 분리 저장합니다.
              </p>
              <p>
                <strong>gemini.py</strong>에는 매거진 브랜드의 주제와 문체 지침을 기본값으로
                두어, 참고 계정의 제목 구조를 브랜드 톤에 맞게 변환하는 제안을 생성합니다.
              </p>
            </div>

            <div className="mt-14">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {STACK_CARDS.map((tech) => (
                  <div
                    key={tech}
                    className="flex h-24 items-center justify-center rounded-xl border px-4 text-base font-medium"
                    style={{
                      borderColor: "var(--colors-gray6)",
                      backgroundColor: "var(--colors-gray2)",
                      color: "var(--colors-gray12)",
                      fontFamily: "var(--fonts-mono)",
                    }}
                  >
                    {tech}
                  </div>
                ))}
              </div>
              <div
                className="mt-4 flex items-center justify-center gap-2 text-center text-sm"
                style={{ color: "var(--colors-gray11)" }}
              >
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: "var(--orange2)" }}
                />
                <span>개인 기획·제작 · AI 코딩 도구 활용</span>
              </div>
            </div>
          </section>

          {/* SECTION 3: 블러-포커스 대시보드 설계 판단 4가지 */}
          <section
            id="decisions"
            className="relative flex flex-col items-center"
            style={{ marginTop: "var(--section-gap)" }}
          >
            <div
              className="dd-testimonials w-full"
              style={{ maxHeight: expandedWall ? "2400px" : "8lh" }}
            >
              {DASHBOARD_DECISIONS.map((item) => (
                <span key={item.name}>
                  <a href="#structure">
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

              {!expandedWall && (
                <div
                  data-fade="true"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 transition-opacity duration-150"
                  style={{
                    background: "linear-gradient(to bottom, transparent, var(--sheet-bg) 92%)",
                  }}
                />
              )}
            </div>

            <button
              type="button"
              onClick={() => setExpandedWall((prev) => !prev)}
              className="mt-5 text-sm font-medium transition-opacity hover:opacity-65"
              style={{ color: "var(--colors-gray11)" }}
            >
              {expandedWall ? "설계 판단 접기 ⌃" : "설계 판단 전체 보기 ⌄"}
            </button>
          </section>

          {/* SECTION 4: 3단계 구현 흐름 */}
          <section id="structure" style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              Flow (3 Steps)
            </h2>

            <p className="dd-body-text mt-6">
              대시보드는 <strong>자료 수집</strong>, <strong>AI 분석</strong>,{" "}
              <strong>지표 검토</strong> 3단계로 분리해 동작합니다.
            </p>

            <div className="mt-8 flex flex-wrap gap-2" role="tablist">
              {UNITS.map((unit, idx) => {
                const active = activeUnit === idx;
                return (
                  <button
                    key={unit.name}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveUnit(idx)}
                    className="rounded-full border px-4 py-1.5 text-sm font-medium transition-colors"
                    style={{
                      borderColor: active ? "var(--colors-gray12)" : "var(--colors-gray6)",
                      backgroundColor: active ? "var(--colors-gray12)" : "transparent",
                      color: active ? "var(--sheet-bg)" : "var(--colors-gray11)",
                    }}
                  >
                    {unit.name}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 text-sm" style={{ color: "var(--colors-gray11)" }}>
              {UNITS[activeUnit].description}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {UNITS[activeUnit].items.map((item, idx) => (
                <div
                  key={item}
                  className="flex items-baseline justify-between gap-3 rounded-xl border px-4 py-3.5"
                  style={{
                    borderColor: "var(--colors-gray6)",
                    backgroundColor: "var(--colors-gray2)",
                  }}
                >
                  <span className="text-base font-medium" style={{ color: "var(--colors-gray12)" }}>
                    {item}
                  </span>
                  <span
                    className="shrink-0 text-xs"
                    style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 5: 확인 범위 & 대시보드 FAQ */}
          <section id="scope" style={{ marginTop: "var(--section-gap)" }}>
            <h2 className="dd-section-title">
              <span className="dd-section-indicator" aria-hidden="true" />
              Scope &amp; FAQ
            </h2>

            <ul className="mt-6 space-y-4">
              {[
                "수집 계정 자료(accounts)와 AI 분석 결과(ai_saved)를 SQLite에 분리 저장하고 재조회하는 구조 구현",
                "비공개 좋아요 제외 및 평균·중앙값 동시 표시 계산 기준 구현",
                "일부 이미지 URL 만료 및 저장 시점 차이에 따른 재검토 필요성 명시",
                "조사 시간 단축·반응 개선 등 미측정 수치는 성과로 기재하지 않음",
              ].map((line) => (
                <li key={line} className="dd-body-text relative pl-8 sm:pl-0">
                  <Check
                    className="absolute left-0 top-2.5 h-5 w-5 sm:-left-8"
                    style={{ color: "var(--accent-text)" }}
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-12 divide-y" style={{ borderColor: "var(--colors-gray6)" }}>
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

            <div className="mt-14">
              <Link
                href="/work"
                className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Work 목록으로 돌아가기</span>
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
