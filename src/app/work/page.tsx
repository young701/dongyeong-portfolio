"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { assetPath, PROJECTS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

interface WorkCard {
  title: string;
  date: string;
  mediaType: string | null;
  mediaUrl: string | null;
  href: string | null;
  external: boolean;
}

// PROJECTS(16건) 외의 공개 웹 프로토타입 2건(슬롯머신·매거진 웹)을 함께 배치합니다. (하고재비·Are.na 제외)
const EXTRA_WORK_CARDS: WorkCard[] = [
  {
    title: "AI 해커톤 주제 슬롯머신",
    date: "2026",
    mediaType: "image",
    mediaUrl: assetPath("/assets/work-covers/slot-machine-v4-modulabs.png"),
    href: assetPath("/apps/slot-machine/index.html"),
    external: false,
  },
  {
    title: "매거진 웹 프로토타입",
    date: "2026",
    mediaType: "image",
    mediaUrl: assetPath("/assets/work-covers/magazine-web-v4-modulabs.png"),
    href: assetPath("/apps/magazine/index.html"),
    external: false,
  },
];

function LazyVideo({ src }: { src: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.play().catch(() => {});
          } else {
            el.pause();
          }
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      style={{ aspectRatio: "16 / 10" }}
      className="block w-full object-cover"
    />
  );
}

// 모든 프로젝트 카드를 동일한 16:10 크기 3열 그리드로 배치하고, 호버 시 입체적으로 떠오르는 팝업 효과를 적용합니다.
export default function WorkPage() {
  const cards: WorkCard[] = [
    ...PROJECTS.map((project) => ({
      title: project.title,
      date: project.year,
      mediaType: project.coverImage ? "image" : null,
      mediaUrl: project.coverImage || null,
      href: project.href && !project.external ? project.href : `/projects/${project.slug}`,
      external: false,
    })),
    ...EXTRA_WORK_CARDS,
  ];

  return (
    <div className="min-h-screen px-4 pb-24 pt-20 sm:px-6">
      <Minimap />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card, idx) => {
          const inner = (
            <div
              className="group relative overflow-hidden rounded-[12px] border transition-all duration-300 ease-out hover:z-10 hover:-translate-y-2.5 hover:scale-[1.035] hover:shadow-[0_28px_60px_rgba(0,0,0,0.48)]"
              style={{
                borderColor: "var(--colors-gray6)",
                backgroundColor: "#0a0a0c",
              }}
            >
              {card.mediaType === "video" && card.mediaUrl ? (
                <LazyVideo src={card.mediaUrl} />
              ) : card.mediaType === "image" && card.mediaUrl ? (
                <img
                  src={card.mediaUrl}
                  alt={card.title}
                  loading="lazy"
                  style={{ aspectRatio: "16 / 10" }}
                  className="block w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
              ) : (
                <div
                  className="flex items-center justify-center p-10 text-center"
                  style={{ aspectRatio: "16 / 10", color: "#f2f2f2" }}
                >
                  <span className="text-lg font-medium tracking-tight">{card.title}</span>
                </div>
              )}

              {/* 카드 하단 오버레이 메타 바 */}
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 text-[13px]"
                style={{
                  background: "linear-gradient(to top, rgba(0,0,0,0.72), transparent)",
                }}
              >
                <span className="font-normal tracking-[-0.01em]" style={{ color: "#f5f5f5" }}>
                  {card.title}
                  {card.href ? " ↗" : ""}
                </span>
                <span style={{ color: "rgba(245,245,245,0.65)" }}>{card.date}</span>
              </div>
            </div>
          );

          if (card.href) {
            // 정적 HTML 앱(/apps/...)은 같은 탭에서 일반 링크로 열어 뒤로가기(history.back)가 바로 작동하게 합니다.
            if (card.external || card.href.includes("/apps/")) {
              return (
                <a
                  key={`${card.title}-${idx}`}
                  href={card.href}
                  target={card.external ? "_blank" : undefined}
                  rel={card.external ? "noopener noreferrer" : undefined}
                  className="block"
                >
                  {inner}
                </a>
              );
            }
            return (
              <Link key={`${card.title}-${idx}`} href={card.href} className="block">
                {inner}
              </Link>
            );
          }

          return <div key={`${card.title}-${idx}`}>{inner}</div>;
        })}
      </div>
    </div>
  );
}
