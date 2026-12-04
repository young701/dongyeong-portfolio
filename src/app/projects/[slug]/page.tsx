import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/dongyeong";
import { ReadingScan } from "@/components/MotionElements";
import { Minimap } from "@/components/Minimap";

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

// 프로젝트 상세: 4단 서사(Problem → Friction → Decision → Verification) + 3단계 흐름도 + 핵심 코드 스니펫
export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const item = PROJECTS[idx];
  const prevItem = idx > 0 ? PROJECTS[idx - 1] : null;
  const nextItem = idx < PROJECTS.length - 1 ? PROJECTS[idx + 1] : null;

  const narrativeBlocks = [
    { label: "01 · PROBLEM", title: "풀고자 한 문제", body: item.narrative.problem },
    { label: "02 · FRICTION", title: "개발·실사용 중 막힌 지점", body: item.narrative.friction },
    { label: "03 · DECISION", title: "선택한 구조와 이유", body: item.narrative.decision },
    { label: "04 · VERIFICATION", title: "검증 기준과 결과", body: item.narrative.verification },
  ];

  return (
    <div className="dd-root min-h-screen pb-28">
      <Minimap />
      <ReadingScan />

      <div className="dd-container">
        <div
          className="mb-6 flex items-center justify-between text-xs"
          style={{ color: "var(--colors-gray11)" }}
        >
          <Link href="/work" className="underline-offset-4 hover:underline">
            ← Work 목록
          </Link>
          <span style={{ fontFamily: "var(--fonts-mono)" }}>
            {item.category} · {item.year}
          </span>
        </div>

        <header className="mb-10">
          <h1 className="t-h1">{item.title}</h1>
          <p className="t-lead mt-4 max-w-[700px]">{item.oneLiner}</p>

          {/* 라이브 체험 / GitHub / Colab 바로가기 */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target={item.liveUrl.startsWith("http") ? "_blank" : undefined}
                rel={item.liveUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85"
                style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
              >
                <span>Open App</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {item.repoUrl && (
              <a
                href={item.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {item.href && item.external && (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <span>{item.linkLabel || "원문 열기"}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
            {item.href && !item.external && (
              <Link
                href={item.href}
                className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-75"
                style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
              >
                <span>전용 케이스 스터디 열기 ↗</span>
              </Link>
            )}
          </div>
        </header>

        {/* 1) 대표 3D 비주얼 에셋 (상세 페이지 첫 이미지) */}
        {(item.coverImage || item.image) && (
          <figure
            className="mb-6 overflow-hidden rounded-xl border"
            style={{ borderColor: "var(--colors-gray6)", backgroundColor: "#0a0a0c" }}
          >
            <img
              src={item.coverImage || item.image}
              alt={`${item.title} 3D 대표 에셋`}
              className="block w-full"
            />
          </figure>
        )}

        {/* 2) 실제 구현 결과 화면 및 추가 작업 캡처 */}
        {(item.image || (item.galleryImages && item.galleryImages.length > 0)) && (
          <section className="mb-8 space-y-4">
            <div
              className="text-[11px] font-medium uppercase tracking-wider"
              style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
            >
              RESULT SCREENS · 실제 구현 결과 화면
            </div>
            {item.image && (
              <figure
                className="overflow-hidden rounded-xl border"
                style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--colors-gray2)" }}
              >
                <img src={item.image} alt={`${item.title} 실제 결과 화면`} className="block w-full" />
                <figcaption className="t-meta px-4 py-2.5">{item.title} · 실제 구현 화면</figcaption>
              </figure>
            )}
            {item.galleryImages && item.galleryImages.length > 0 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {item.galleryImages.map((g) => (
                  <figure
                    key={g.src}
                    className="overflow-hidden rounded-xl border"
                    style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--colors-gray2)" }}
                  >
                    <img src={g.src} alt={g.caption} className="block max-h-[420px] w-full object-contain bg-[var(--colors-gray1)]" />
                    <figcaption className="t-meta px-3.5 py-2">{g.caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 핵심 구현 및 검증 포인트 */}
        {item.details.length > 0 && (
          <section
            className="mb-8 rounded-xl border p-5"
            style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--sheet-bg)" }}
          >
            <div
              className="mb-3 text-[11px] font-medium uppercase tracking-wider"
              style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
            >
              KEY HIGHLIGHTS · 핵심 구현 내용
            </div>
            <ul className="space-y-2.5 text-sm leading-relaxed" style={{ color: "var(--colors-gray12)" }}>
              {item.details.map((detail) => (
                <li key={detail} className="flex items-start gap-2.5">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: "var(--accent)" }}
                  />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* 3단계 핵심 흐름도 */}
        <section
          className="mb-10 rounded-xl border p-5"
          style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--sheet-bg)" }}
        >
          <div
            className="mb-3 text-[11px] font-medium uppercase tracking-wider"
            style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
          >
            CORE WORKFLOW
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {item.flowSteps.map((step, i) => (
              <div
                key={step}
                className="flex items-center gap-3 rounded-lg border px-3.5 py-3"
                style={{ borderColor: "var(--colors-gray4)", backgroundColor: "var(--colors-gray2)" }}
              >
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--accent-ink)",
                    fontFamily: "var(--fonts-mono)",
                  }}
                >
                  {i + 1}
                </span>
                <span className="text-sm font-medium" style={{ color: "var(--colors-gray12)" }}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 4단 심층 서사 (Problem → Friction → Decision → Verification) — 단일 열 에디토리얼 */}
        <section className="divide-y border-t" style={{ borderColor: "var(--colors-gray6)" }}>
          {narrativeBlocks.map((block) => (
            <div
              key={block.label}
              className="py-7"
              style={{ borderColor: "var(--colors-gray6)" }}
            >
              <div className="t-eyebrow">{block.label}</div>
              <h2 className="t-h2 mt-1.5">{block.title}</h2>
              <p className="t-body mt-3 max-w-[700px]">{block.body}</p>
            </div>
          ))}
        </section>

        {/* 실제 코드/프롬프트 하네스 검증 증거 */}
        {item.codeSnippet && (
          <section className="mt-10">
            <div
              className="overflow-hidden rounded-xl border"
              style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--colors-gray2)" }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5 text-xs"
                style={{ borderColor: "var(--colors-gray6)", fontFamily: "var(--fonts-mono)" }}
              >
                <span style={{ color: "var(--colors-gray12)" }}>{item.codeSnippet.filename}</span>
                <span style={{ color: "var(--colors-gray11)" }}>{item.codeSnippet.caption}</span>
              </div>
              <pre
                className="overflow-x-auto p-4 text-xs leading-relaxed sm:text-[13px]"
                style={{ color: "var(--colors-gray12)", fontFamily: "var(--fonts-mono)" }}
              >
                <code>{item.codeSnippet.code}</code>
              </pre>
            </div>
          </section>
        )}

        {/* 사용 기술 태그 */}
        <div className="mt-8 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border px-2.5 py-0.5 text-[11px]"
              style={{
                borderColor: "var(--colors-gray6)",
                color: "var(--colors-gray11)",
                fontFamily: "var(--fonts-mono)",
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {item.note && (
          <p
            className="mt-6 rounded-lg border px-4 py-3 text-xs leading-relaxed"
            style={{
              borderColor: "var(--colors-gray6)",
              backgroundColor: "var(--colors-gray2)",
              color: "var(--colors-gray11)",
            }}
          >
            {item.note}
          </p>
        )}

        {/* 이전 / 다음 프로젝트 */}
        <nav
          className="mt-14 flex items-center justify-between border-t pt-6 text-sm"
          style={{ borderColor: "var(--colors-gray6)" }}
        >
          {prevItem ? (
            <Link href={`/projects/${prevItem.slug}`} className="hover:opacity-70">
              ← {prevItem.title}
            </Link>
          ) : (
            <span />
          )}
          {nextItem ? (
            <Link href={`/projects/${nextItem.slug}`} className="hover:opacity-70">
              {nextItem.title} →
            </Link>
          ) : (
            <Link href="/work" className="hover:opacity-70">
              Work 목록 →
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
