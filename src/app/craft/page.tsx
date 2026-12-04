"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { PROJECTS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

interface CraftCard {
  title: string;
  date: string;
  mediaType: string | null;
  mediaUrl: string | null;
  aspect: number;
  href: string | null;
  external: boolean;
  theme: string;
  position: string;
}

// 화면에 보일 때만 비디오를 재생(IntersectionObserver)해 70개 비디오가 있어도 프레임 끊김이 없습니다.
function LazyVideo({ src, aspect }: { src: string; aspect: number }) {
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
      style={{ aspectRatio: String(aspect) }}
      className="block w-full object-cover"
    />
  );
}

// rauno.me/craft의 실제 3열 Masonry + 실제 cdn.rauno.me 비디오/이미지 카드를 1:1 재현합니다.
export default function CraftPage() {
  const cards: CraftCard[] = PROJECTS.map(p=>({ title:p.title,date:p.year,mediaType:p.coverImage?"image":null,mediaUrl:p.coverImage||null,aspect:1.6,href:p.href && !p.external?p.href:`/projects/${p.slug}`,external:false,theme:"light",position:"bottom" }));

  return (
    <div className="min-h-screen px-2 pb-24 pt-32">
      <Minimap />

      <div className="columns-1 gap-2 sm:columns-2 lg:columns-3">
        {cards.map((card, idx) => {
          const isLightCard = card.theme === "light";
          const isTop = card.position === "top";
          const textColor = isLightCard ? "#111111" : "#f2f2f2";
          const mutedColor = isLightCard ? "rgba(17,17,17,0.58)" : "rgba(242,242,242,0.58)";

          const inner = (
            <div
              className="group relative mb-2 break-inside-avoid overflow-hidden rounded-[6px] border"
              style={{
                borderColor: "var(--colors-gray6)",
                backgroundColor: isLightCard ? "#f5f5f5" : "#111111",
              }}
            >
              {card.mediaType === "video" && card.mediaUrl ? (
                <LazyVideo src={card.mediaUrl} aspect={card.aspect || 1.6} />
              ) : card.mediaType === "image" && card.mediaUrl ? (
                <img
                  src={card.mediaUrl}
                  alt={card.title}
                  loading="lazy"
                  style={{ aspectRatio: String(card.aspect || 1.6) }}
                  className="block w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                />
              ) : (
                <div
                  className="flex items-center justify-center p-10 text-center"
                  style={{ aspectRatio: "16 / 10", color: textColor }}
                >
                  <span className="text-lg font-medium tracking-tight">{card.title}</span>
                </div>
              )}

              {/* 원본 rauno.me/craft 카드 상단/하단 오버레이 메타 바 */}
              <div
                className={`pointer-events-none absolute inset-x-0 flex items-center justify-between px-3.5 py-2.5 text-[13px] ${
                  isTop ? "top-0" : "bottom-0"
                }`}
                style={{
                  background: isTop
                    ? isLightCard
                      ? "linear-gradient(to bottom, rgba(255,255,255,0.72), transparent)"
                      : "linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)"
                    : isLightCard
                      ? "linear-gradient(to top, rgba(255,255,255,0.78), transparent)"
                      : "linear-gradient(to top, rgba(0,0,0,0.6), transparent)",
                }}
              >
                <span className="font-normal tracking-[-0.01em]" style={{ color: textColor }}>
                  {card.title}
                  {card.href ? " ↗" : ""}
                </span>
                <span style={{ color: mutedColor }}>{card.date}</span>
              </div>
            </div>
          );

          if (card.href) {
            if (card.external) {
              return (
                <a
                  key={`${card.title}-${idx}`}
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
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
