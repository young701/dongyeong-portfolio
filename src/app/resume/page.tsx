"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Mail, MapPin, Phone, Printer } from "lucide-react";
import { Minimap } from "@/components/Minimap";
import { assetPath, CAPABILITY_GROUPS, PROFILE } from "@/data/dongyeong";

// 최신 5페이지 피그마 이력서·자기소개서 전문을 현재 사이트의 다크/라이트 디자인 시스템과 인쇄 레이아웃에 맞춰 100% 반영했습니다.

const CORE_PROJECTS = [
  {
    title: "매거진 AI 분석 대시보드",
    badge: "대표 프로젝트 · 개인 기획·제작",
    stack: "Python · FastAPI · Apify · Gemini · SQLite",
    href: "/work/dashboard",
    bullets: [
      { label: "문제 정의", text: "매거진 게시물 조사와 반응 비교를 한곳에서 수행할 도구 기획" },
      { label: "흐름 설계", text: "Apify 수집 → Gemini 분석 → SQLite 저장·조회로 연결" },
      { label: "구현", text: "재수집과 저장 자료 조회를 분리하고 요청 실패 시 기존 자료 표시" },
      { label: "검토 기준", text: "비공개 좋아요 제외, 평균·중앙값 병기, 브랜드 맥락을 지침에 반영" },
    ],
  },
  {
    title: "포스터 그리드 분석기",
    badge: "주요 프로젝트 · 개인 기획·제작",
    stack: "JavaScript · React · Gemini · SVG",
    href: "/projects/poster-grid-analyzer",
    bullets: [
      { text: "포스터의 배치 구조를 읽기 위해 기존 도구를 참고해 AI 분석·그리드 표시 재구현" },
      { text: "판정 지침과 결과 표시를 개선하고 SVG 내보내기·Figma 값 변환으로 연결" },
    ],
  },
  {
    title: "Brewit · 커피 기록과 AI 정보 추출",
    badge: "주요 프로젝트 · 개인 기획·제작 · App",
    stack: "JavaScript · Next.js · 생성형 AI",
    href: "/projects/brewit",
    bullets: [
      { text: "커피 정보를 기록하는 앱을 제작하고 HTML판에서 Next.js판으로 이전" },
      { text: "이전판의 영상 레시피 추출, 이후판의 원두 사진 추출·확인 흐름 구성" },
    ],
  },
  {
    title: "Gemini 캐릭터 대화 서비스",
    badge: "주요 프로젝트 · 개인 기획·제작",
    stack: "Next.js · Gemini · 로컬 저장",
    href: "/projects/gemini-character-chat",
    bullets: [
      { text: "기존 서비스를 참고해 캐릭터·문체·사용자 설정을 하나의 대화 지침으로 구성" },
      { text: "Gemini 답변 스트리밍 → 대화 저장 → 되감기·재생성 흐름 구현" },
    ],
  },
  {
    title: "Gemini 해커톤 주제 생성기",
    badge: "주요 프로젝트 · 개인 제작 · Live",
    stack: "JavaScript · Next.js · Gemini API · Vercel",
    href: "/work/slot-machine",
    bullets: [
      { text: "주제 선정의 어려움을 생성 요청 → JSON 응답 → 저장·추첨 흐름으로 구체화" },
      { text: "초보자의 2시간 내 구현 범위와 입력·산출물이 드러나도록 생성 지침 작성" },
    ],
  },
  {
    title: "3D 서평 포트폴리오",
    badge: "주요 프로젝트 · 개인 기획·제작 · 3D",
    stack: "TypeScript · Three.js · Vite · WebGL",
    href: "/projects/3d-book-portfolio",
    bullets: [
      { text: "sebneil.com의 3D 원형 갤러리 원리를 역분석해 달 출판사 실도서 30권 3D 단행본 리그 구현" },
      { text: "드래그·던지기·바닥 충돌 물리 인터랙션과 6열 아카이브 표, 반응형 모바일 전환 구현" },
    ],
  },
];

const SUPPORT_ACTIVITIES = [
  {
    title: "비전공자 AI 스터디 발표·실습 준비",
    badge: "개인 발표자료 제작",
    meta: "첫 모임 발표 구성 · HTML 발표자료",
    bullets: [
      "모두의연구소를 벤치마킹하며 AI 스터디 진행 방식을 직접 제안",
      "원하는 결과물과 준비 시간을 묻는 질문, 함께 실습할 방식을 논의할 자료 제작",
    ],
  },
  {
    title: "교안·녹취 기반 개인 학습자료 제작",
    badge: "개인 학습 프로젝트",
    meta: "NotebookLM · AI 작업 지침 · HTML · PDF",
    bullets: [
      "교안·녹취 → 원문 정리 → 설명·연습·해설로 이어지는 AI 제작 지침 구성",
      "출처와 미확인 항목을 남기고 비교표·복습본·연습시험을 목적별로 제작",
    ],
  },
  {
    title: "동기·후배 AI 학습 지원 및 지침서 제작",
    badge: "시험·과제 준비 과정",
    meta: "설명 및 AI용 작업 지침",
    bullets: [
      "판단 없이 AI에 의존하거나 토큰을 과도하게 쓰는 학습 과정의 병목 파악",
      "작업 흐름을 설명하고 AI에게 제공할 지침서를 작성해 학습 과정 개선 지원",
    ],
  },
];

const DATA_PROJECTS = [
  {
    title: "YouTube 댓글·문화 인식 분석",
    badge: "수업 실습 · Colab",
    stack: "Python · YouTube API · Gemini · pandas",
    href: "https://colab.research.google.com/drive/1LlnnZPISlytjvpqXlf_66H_H546viQo-",
    bullets: [
      "댓글 수집·정제 → Gemini 분류 → 키워드·워드클라우드·해석 보고서 생성",
      "표본 사전 테스트와 배치 처리, 중간 저장·재개 흐름 구성",
    ],
  },
  {
    title: "다문화 SNS 캠페인 기획 파이프라인",
    badge: "수업 과제 · Colab",
    stack: "YouTube API · Gemini · Pydantic",
    href: "https://colab.research.google.com/drive/19G_GphvQ9MveH1V40eAJI9cK3XMjYCoL",
    bullets: [
      "댓글 → 분류·시각화 → 캠페인 브리프·이미지용 프롬프트로 작업 연결",
      "Pydantic·JSON 출력, 데이터 재로드, 실행 로그·ZIP 정리 코드 구성",
    ],
  },
  {
    title: "구장 이미지 분석·굿즈·이벤트 기획",
    badge: "수업 실습 · Colab",
    stack: "Naver 검색 API · Gemini · pandas",
    href: "https://colab.research.google.com/drive/1Rvb4_ebijxkn6YS74-GEfDmc4Eze1E71",
    bullets: [
      "이미지 수집·중복 제거 → 시각 분류·교차표 → 굿즈·이벤트 아이디어 생성",
      "검색 자료를 팬 경험에 관한 기획 입력으로 바꾸는 분석 흐름 구성",
    ],
  },
  {
    title: "야구 유니폼 리브랜딩 워크플로",
    badge: "가상 과제 · Colab",
    stack: "이미지 검색 · 시각 분석 · 생성형 AI",
    href: "https://colab.research.google.com/drive/1OpBEQ8LJuGWyl_6YIkuzbsL9doR5vIdc",
    bullets: [
      "유니폼 이미지 분석 → 가상 구단 콘셉트 브리프 → 영문 이미지 프롬프트 구성",
      "가상 구단 콘셉트 과제로 실제 구단 수행 이력과 구분",
    ],
  },
  {
    title: "KBO 숏츠 분석·스토리보드",
    badge: "수업 실습 · Colab",
    stack: "YouTube API · Gemini · yt-dlp · OpenCV",
    href: "https://colab.research.google.com/drive/1DBFYwc5OszpQwcQvgcGONyxYZNnLA852",
    bullets: [
      "반응 지표 계산·프레임 추출 → AI 분석 → 텍스트 스토리보드 생성 코드",
      "수치 지표와 시각 프레임을 함께 기획 입력으로 연결하는 파이프라인 구성",
    ],
  },
  {
    title: "AI 기반 Drive 파일 분류",
    badge: "자동화 실험 · Colab",
    stack: "Python · Gemini · JSON",
    href: "https://colab.research.google.com/drive/1Da_PM7wKgR06ISwtB8sugvT2tSDfkfXw",
    bullets: [
      "파일명 → AI 분류·JSON 응답 → 폴더 생성·파일 이동, 중복 파일명 처리",
      "배치 단위 분류와 오류 복구 지점을 함께 점검한 자동화 실험",
    ],
  },
];

const MOTIVATION_PARAGRAPHS = [
  "광고홍보 전공 수업에서 AI로 시장과 타깃을 분석하며, 전공에서 배운 기획을 AI와 연결할 수 있다는 가능성을 발견했습니다. 무엇을 알아야 기획의 방향을 정할 수 있는지 생각하고, 필요한 정보를 AI로 탐색하는 과정이 흥미로웠습니다. 이후 AI를 계속 공부하며 매거진 분석 대시보드와 여러 도구를 직접 기획·제작했습니다. 관심은 개별 기능을 사용하는 데서 업무의 순서와 판단 기준을 설계하는 일로 넓어졌습니다.",
  "그 과정에서 제가 지향하는 AX의 방향도 구체화됐습니다. AI가 맡을 작업을 정하고, 사람이 확인할 지점을 남기며, 결과가 다음 행동으로 이어지도록 흐름을 만드는 것입니다. 매거진 대시보드에서는 게시물 수집·분석·저장을 연결하고, 이미 모은 자료를 다시 확인할 수 있도록 구성했습니다. 기획에 필요한 정보를 정하는 관점과 이를 작동하는 도구로 구현하는 경험을 함께 쌓고자 했습니다.",
  "모두의연구소와의 접점은 AI 스터디를 어떻게 진행할지 고민하던 때 시작됐습니다. 모두의연구소를 알게 된 뒤 이를 벤치마킹해 스터디 진행 방식을 직접 제안했습니다. 저에게 모두의연구소는 지원을 준비하며 처음 접한 기관이 아니라, 함께 배우는 방식을 고민할 때 참고했던 곳입니다. 제가 배운 방법을 다른 사람과 나누고, 그 과정에서 다시 배우려는 태도를 교육 현장에서도 이어가고 싶습니다.",
  "동기·후배들의 AI 학습을 도운 경험은 보조강사 지원을 결심하는 계기가 됐습니다. 시험과 과제를 준비하면서 토큰을 과도하게 사용하거나, 결과를 검토하지 않고 판단까지 AI에 맡기는 모습을 보았습니다. 저는 작업 흐름을 설명하고 AI에게 제공할 지침서를 작성해 학습을 도왔습니다. 이 경험을 통해 도구의 기능을 아는 것과 자신의 과제에 맞게 사용하는 것 사이에 간격이 있다는 점에 주목하게 됐습니다.",
  "모두의연구소의 보조강사로서 이 간격을 좁히는 역할을 하고 싶습니다. 학습자가 하려는 일과 현재 막힌 지점을 먼저 듣고, 과제를 실행 가능한 단계로 나누어 설명하겠습니다. 답을 전달하는 데 그치지 않고 어떤 입력이 필요하며 무엇을 확인해야 하는지 함께 살피겠습니다. 광고홍보에서 익힌 시장·타깃 이해와 AI 구현 경험을 결합해, 학습자가 자신의 목적에 맞는 활용 방법을 찾도록 돕는 AX 실무자로 성장하겠습니다.",
];

const STRENGTH_SECTIONS = [
  {
    title: "[ 학습의 병목을 찾아 작업 순서를 정리합니다 ]",
    paragraphs: [
      "동기·후배들이 시험과 과제를 준비하며 AI를 활용하는 과정에서 토큰 낭비와 판단의 위임이 반복되는 모습을 보았습니다. 저는 작업 흐름을 직접 설명하고 AI에게 제공할 지침서를 작성하는 방식으로 도왔습니다. 사용자가 해야 할 일을 순서대로 정리하고, AI에게 맡길 작업을 분명하게 전달하도록 지원한 경험입니다.",
      "이 경험에서 얻은 관점은 질문에 답하기 전에 학습자가 어떤 과제를 해결하려는지 파악해야 한다는 것입니다. 같은 기능을 사용하더라도 목적과 진행 단계에 따라 필요한 설명은 달라질 수 있습니다. 보조강사로 참여한다면 학습자가 시도한 과정과 어려움을 듣고, 문제를 과제 이해·입력 구성·실행·결과 검토 단계로 나누어 살피겠습니다.",
      "설명이 끝난 뒤에는 학습자가 다음에 할 일을 자신의 말로 정리할 수 있도록 돕겠습니다. 반복해서 참고해야 하는 내용은 간단한 지침으로 정리하고, AI에 전달할 조건과 사람이 확인할 항목을 구분하겠습니다. 제가 해왔던 워크플로우 지원을 실습 현장의 학습 지원으로 이어가고 싶습니다.",
    ],
  },
  {
    title: "[ 기획 의도를 작동하는 도구로 구현합니다 ]",
    paragraphs: [
      "대표 프로젝트인 매거진 대시보드에서는 게시물 수집·분석·저장을 연결했습니다. 저장한 자료를 조회하는 과정과 새 자료를 수집하는 과정을 분리하고, 외부 요청이 실패해도 기존 자료를 확인할 수 있도록 구성했습니다. 기능을 연결하는 과정에서 정상적으로 실행될 때의 흐름과 실패했을 때 사용자가 이어갈 작업을 함께 고려했습니다.",
      "이 경험은 AX를 구체적으로 설명할 수 있는 기반입니다. 저는 AX를 업무의 목적에 맞게 정보와 도구, 검토 과정을 연결하는 일로 이해합니다. 광고홍보 전공에서 배운 시장·타깃에 대한 관점은 무엇을 분석할지 정하는 데, 직접 구현한 경험은 그 요구를 기능과 작업 순서로 옮기는 데 활용하고자 합니다.",
      "보조강사로서는 학습자가 만들고 싶은 결과를 작은 기능으로 나누고, 각 단계에서 확인할 결과를 정하도록 돕겠습니다. 오류가 발생하면 입력과 출력, 외부 연결 중 어디에서 흐름이 멈췄는지 함께 살피겠습니다. 학습자가 구현 과정과 자신의 기획 의도를 연결해 설명할 수 있도록 지원하겠습니다.",
    ],
  },
  {
    title: "[ AI 결과를 판단할 기준을 함께 마련합니다 ]",
    paragraphs: [
      "매거진 대시보드에서는 비공개 좋아요를 0으로 취급하지 않고, 평균과 중앙값을 함께 표시했습니다. 확인할 수 없는 값이 실제 반응이 없는 값처럼 해석되지 않도록 하고, 하나의 수치만으로 판단하지 않도록 구성한 것입니다. 개인 학습자료를 만들 때도 원문과 AI 설명을 나누고, 확인하지 못한 내용은 남겨 두었습니다.",
      "저는 이 경험을 AI 활용에서 사람이 맡아야 할 검토와 연결해 생각합니다. 답변이 자연스럽다는 이유만으로 사실과 해석이 모두 맞는 것은 아닙니다. 자료의 출처, 빠진 정보, 결과를 읽는 기준을 확인해야 다음 작업의 방향도 정할 수 있습니다. AI를 활용하는 능력에 결과의 한계를 설명하는 능력이 함께 필요하다고 생각합니다.",
      "교육 현장에서는 학습자가 원자료와 AI 답변을 대조하고, 확인된 내용과 추가 확인이 필요한 내용을 구분하도록 돕겠습니다. 실습을 마칠 때도 결과물뿐 아니라 어떤 기준으로 검토했는지 설명하도록 안내하겠습니다. 학습자가 AI를 활용하면서 자신의 판단을 유지하도록 지원하는 것이 제가 기여하고 싶은 부분입니다.",
    ],
  },
];

const TOC = [
  { id: "education", label: "학력" },
  { id: "projects", label: "대표·주요 프로젝트" },
  { id: "capabilities", label: "3D · 멀티 툴" },
  { id: "support", label: "학습 지원 활동" },
  { id: "data", label: "데이터 분석·기획" },
  { id: "motivation", label: "지원동기" },
  { id: "strengths", label: "직무상 강점" },
];

export default function ResumePage() {
  return (
    <div
      className="min-h-screen px-5 pb-28 pt-24 sm:px-10"
      style={{ backgroundColor: "var(--colors-gray1)", color: "var(--colors-gray12)" }}
    >
      <Minimap />

      <div className="mx-auto max-w-[880px]">
        {/* 상단 네비게이션 + 인쇄/PDF 버튼 */}
        <header className="print-hide mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm transition-opacity hover:opacity-65"
              style={{ color: "var(--colors-gray11)" }}
            >
              <ArrowLeft className="h-4 w-4" />
              <span>홈</span>
            </Link>
            <span style={{ color: "var(--colors-gray6)" }}>/</span>
            <span className="text-sm font-medium" style={{ color: "var(--colors-gray12)" }}>
              이력서 · 자기소개서 (5 Pages)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/work"
              className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-opacity hover:opacity-75"
              style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
            >
              <span>Work 전체 보기</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <Printer className="h-3.5 w-3.5" />
              <span>인쇄 / PDF 저장</span>
            </button>
          </div>
        </header>

        {/* 섹션 바로가기 목차 */}
        <nav
          aria-label="이력서 섹션 바로가기"
          className="print-hide mb-6 flex flex-wrap gap-2"
        >
          {TOC.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="rounded-full border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-75"
              style={{
                borderColor: "var(--colors-gray6)",
                backgroundColor: "var(--sheet-bg)",
                color: "var(--colors-gray11)",
              }}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* 이력서 본문 (외곽 박스·테두리 없이 열린 에디토리얼 레이아웃) */}
        <article className="py-4">
          {/* PAGE 1: 기본 프로필 & 한 줄 소개 */}
          <section
            className="flex flex-col-reverse gap-6 border-b pb-8 sm:flex-row sm:items-start sm:justify-between"
            style={{ borderColor: "var(--colors-gray6)" }}
          >
            <div>
              <p
                className="text-xs font-medium uppercase tracking-[0.14em]"
                style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
              >
                모두의연구소 · {PROFILE.context.replace("모두의연구소 ", "")}
              </p>
              <div className="mt-2 flex flex-wrap items-baseline gap-3">
                <h1 className="text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
                  {PROFILE.name}
                </h1>
                <span
                  className="text-base font-medium"
                  style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                >
                  {PROFILE.birthDate}
                </span>
              </div>

              <div className="mt-4 flex flex-col gap-1.5 text-sm" style={{ color: "var(--colors-gray11)" }}>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
                  style={{ color: "var(--colors-gray12)" }}
                >
                  <Mail className="h-3.5 w-3.5" style={{ color: "var(--colors-gray9)" }} />
                  <span>{PROFILE.email}</span>
                </a>
                <a
                  href={`tel:${PROFILE.phone}`}
                  className="inline-flex items-center gap-2 transition-opacity hover:opacity-75"
                  style={{ color: "var(--colors-gray12)" }}
                >
                  <Phone className="h-3.5 w-3.5" style={{ color: "var(--colors-gray9)" }} />
                  <span>{PROFILE.phone}</span>
                </a>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5" style={{ color: "var(--colors-gray9)" }} />
                  <span>{PROFILE.address}</span>
                </span>
              </div>
            </div>

            <img
              src={assetPath("/assets/profile.webp")}
              alt="임동영 프로필 사진"
              className="h-32 w-26 shrink-0 rounded-xl border object-cover"
              style={{ borderColor: "var(--colors-gray6)" }}
            />
          </section>

          {/* 한 줄 소개 */}
          <section className="border-b py-7" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2 className="text-lg font-medium tracking-[-0.02em] sm:text-xl">
              기획의 요구를 AI 기반 작업 흐름과 도구로 구체화합니다.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed sm:text-base" style={{ color: "var(--colors-gray11)" }}>
              광고홍보의 시장·타깃 이해를 바탕으로 문제를 정의하고, AI 코딩 도구로 필요한 기능을 구현합니다.
              학습 과정의 병목을 설명과 AI용 지침서로 풀어내는 경험을 쌓고 있습니다.
            </p>
          </section>

          {/* 1. 학력사항 */}
          <section id="education" className="border-b py-8" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              01 · 학력사항 (Education)
            </h2>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <h3 className="text-lg font-medium">단국대학교</h3>
                <p className="mt-0.5 text-sm" style={{ color: "var(--colors-gray11)" }}>
                  광고홍보전공
                </p>
                <p
                  className="mt-1.5 text-sm font-medium"
                  style={{ color: "var(--colors-gray12)", fontFamily: "var(--fonts-mono)" }}
                >
                  {PROFILE.gpa}
                </p>
              </div>
              <span
                className="text-xs font-medium"
                style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
              >
                {PROFILE.graduation}
              </span>
            </div>
          </section>

          {/* 2. 대표 · 주요 프로젝트 */}
          <section id="projects" className="border-b py-8" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              02 · 대표 및 주요 프로젝트 (Featured &amp; Core Projects)
            </h2>
            <div className="mt-5 space-y-6">
              {CORE_PROJECTS.map((project, idx) => (
                <div
                  key={project.title}
                  className={idx > 0 ? "border-t pt-6" : ""}
                  style={{ borderColor: "var(--colors-gray4)" }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <Link
                      href={project.href}
                      className="inline-flex items-center gap-1.5 text-base font-medium hover:underline sm:text-lg"
                    >
                      <span>{project.title}</span>
                      <ArrowUpRight className="print-hide h-4 w-4" style={{ color: "var(--colors-gray9)" }} />
                    </Link>
                    <span
                      className="text-xs"
                      style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                    >
                      {project.badge}
                    </span>
                  </div>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                  >
                    {project.stack}
                  </p>
                  <ul className="mt-3 space-y-1.5 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {project.bullets.map((b) => (
                      <li key={b.text} className="flex gap-2">
                        <span style={{ color: "var(--colors-gray9)" }}>•</span>
                        <span>
                          {"label" in b && b.label ? (
                            <strong className="mr-1.5 font-medium" style={{ color: "var(--colors-gray12)" }}>
                              {b.label}
                            </strong>
                          ) : null}
                          {b.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 3. 멀티 툴 & 3D 모델링 역량 (Blender MCP 등) */}
          <section id="capabilities" className="border-b py-8" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              03 · 멀티 툴 · 3D 모델링 역량 (Blender MCP &amp; Workflows)
            </h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {CAPABILITY_GROUPS.map((cap) => (
                <div
                  key={cap.title}
                  className="border-t pt-4"
                  style={{ borderColor: "var(--colors-gray4)" }}
                >
                  <div className="text-sm font-medium" style={{ color: "var(--colors-gray12)" }}>
                    {cap.title}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {cap.desc}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {cap.items.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-md px-2 py-0.5 text-[11px]"
                        style={{
                          backgroundColor: "var(--colors-gray4)",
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

          {/* 4. 학습 지원 활동 (Page 2) */}
          <section id="support" className="border-b py-8" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              04 · 학습 지원 활동 (Learning Support)
            </h2>
            <div className="mt-5 space-y-5">
              {SUPPORT_ACTIVITIES.map((act, idx) => (
                <div
                  key={act.title}
                  className={idx > 0 ? "border-t pt-5" : ""}
                  style={{ borderColor: "var(--colors-gray4)" }}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-base font-medium">{act.title}</h3>
                    <span
                      className="text-xs"
                      style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
                    >
                      {act.badge}
                    </span>
                  </div>
                  <p
                    className="mt-1 text-xs"
                    style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                  >
                    {act.meta}
                  </p>
                  <ul className="mt-2.5 space-y-1 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {act.bullets.map((b) => (
                      <li key={b} className="flex gap-2">
                        <span style={{ color: "var(--colors-gray9)" }}>•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {/* 5. 데이터 분석·기획 프로젝트 (Page 3 · Colab 6건) */}
          <section id="data" className="border-b py-8" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              05 · 데이터 분석 · 기획 프로젝트 (Google Colab · 6건)
            </h2>
            <div className="mt-5 grid gap-6 sm:grid-cols-2">
              {DATA_PROJECTS.map((item) => (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group border-t pt-4 transition-opacity hover:opacity-80"
                  style={{ borderColor: "var(--colors-gray4)" }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-medium group-hover:underline sm:text-base">
                      {item.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 shrink-0" style={{ color: "var(--colors-gray9)" }} />
                  </div>
                  <div
                    className="mt-1 flex flex-wrap items-center gap-2 text-[11px]"
                    style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                  >
                    <span>{item.badge}</span>
                    <span style={{ color: "var(--colors-gray9)" }}>·</span>
                    <span style={{ color: "var(--colors-gray11)" }}>{item.stack}</span>
                  </div>
                  <ul className="mt-2.5 space-y-1 text-xs leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {item.bullets.map((b) => (
                      <li key={b} className="flex gap-1.5">
                        <span style={{ color: "var(--colors-gray9)" }}>•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </a>
              ))}
            </div>
          </section>

          {/* 6. 지원동기 (Page 4 전문) */}
          <section id="motivation" className="border-b py-8" style={{ borderColor: "var(--colors-gray6)" }}>
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              06 · 지원동기 (Statement of Purpose)
            </h2>
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em]">
              [ 함께 배우는 경험을 AX 학습 지원으로 이어가겠습니다 ]
            </h3>
            <div className="mt-4 space-y-4 text-sm leading-[1.85] sm:text-[15px]" style={{ color: "var(--colors-gray11)" }}>
              {MOTIVATION_PARAGRAPHS.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>

          {/* 7. 직무상 강점 (Page 5 전문) */}
          <section id="strengths" className="pt-8">
            <h2
              className="text-xs font-medium uppercase tracking-[0.14em]"
              style={{ color: "var(--colors-gray9)", fontFamily: "var(--fonts-mono)" }}
            >
              07 · 직무상 강점 (Core Strengths)
            </h2>
            <div className="mt-5 space-y-8">
              {STRENGTH_SECTIONS.map((sec) => (
                <div key={sec.title}>
                  <h3 className="text-base font-medium tracking-[-0.02em] sm:text-lg">
                    {sec.title}
                  </h3>
                  <div
                    className="mt-3 space-y-3.5 text-sm leading-[1.85] sm:text-[15px]"
                    style={{ color: "var(--colors-gray11)" }}
                  >
                    {sec.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
