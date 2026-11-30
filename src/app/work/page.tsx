"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CRAFT_ITEMS, PROJECTS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

function scrambleText(el: HTMLElement | null, originalText: string, iterations = 7, fps = 32) {
  if (!el) return () => {};
  const chars = originalText.split("");
  const indices: number[] = [];
  for (let i = 0; i < chars.length; i++) {
    if (!/\s/.test(chars[i])) indices.push(i);
  }
  const pool = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·/[]#";
  let timer: ReturnType<typeof setTimeout> | null = null;
  let frame = -iterations;
  const total = indices.length;

  const step = () => {
    if (frame > total) {
      el.textContent = originalText;
      return;
    }
    const out = [...chars];
    for (let p = Math.max(frame, 0); p < total; p++) {
      const idx = indices[p];
      out[idx] = p < frame + iterations ? pool[Math.floor(Math.random() * pool.length)] : "";
    }
    el.textContent = out.join("");
    frame += 1;
    timer = setTimeout(step, 1000 / fps);
  };
  step();
  return () => {
    if (timer) clearTimeout(timer);
  };
}

function WorkRow({
  slug,
  title,
  category,
  href,
  external,
  index,
}: {
  slug: string;
  title: string;
  category: string;
  href?: string;
  external?: boolean;
  index: number;
}) {
  const titleRef = useRef<HTMLSpanElement>(null);
  const metaRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const cleanupRef = { current: () => {} };
    const startTimer = setTimeout(() => {
      const s1 = scrambleText(titleRef.current, title);
      const s2 = scrambleText(metaRef.current, category);
      cleanupRef.current = () => {
        s1();
        s2();
      };
    }, index * 75);
    return () => {
      clearTimeout(startTimer);
      cleanupRef.current();
    };
  }, [title, category, index]);

  const targetHref = href && !external ? href : `/projects/${slug}`;

  return (
    <li
      className="opacity-0 transition-opacity duration-300 group-hover/list:opacity-35 hover:!opacity-100"
      style={{ animation: `fadeFrames 0.35s ease ${index * 0.07}s forwards` }}
    >
      <Link
        href={targetHref}
        onMouseEnter={() => scrambleText(titleRef.current, title, 4, 36)}
        className="flex items-center gap-4 py-2 text-[16px]"
      >
        <span ref={titleRef} className="shrink-0" style={{ color: "var(--colors-gray12)" }}>
          {title}
        </span>
        <span className="h-px flex-1" style={{ backgroundColor: "var(--colors-gray6)" }} aria-hidden="true" />
        <span
          ref={metaRef}
          className="shrink-0 text-[13px]"
          style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
        >
          {category}
        </span>
      </Link>
    </li>
  );
}

// Work 페이지: 텍스트 스크램블 목록(List)과 3열 Masonry 시각 갤러리(Gallery)를 한 곳에서 전환합니다.
export default function WorkPage() {
  const [view, setView] = useState<"list" | "gallery">("list");

  return (
    <main className="min-h-screen pb-32 pt-36">
      <Minimap />

      <div className="mx-auto max-w-[960px] px-6">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs" style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}>
              WORK · {PROJECTS.length} PROJECTS / {CRAFT_ITEMS.length} VISUALS
            </div>
            <h1 className="mt-1.5 text-2xl font-medium tracking-tight" style={{ color: "var(--colors-gray12)" }}>
              직접 만든 AI 도구와 분석 프로젝트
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
              List ({PROJECTS.length})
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
              Gallery ({CRAFT_ITEMS.length})
            </button>
          </div>
        </header>

        {view === "list" ? (
          <ul className="group/list flex flex-col gap-[24px] py-6">
            {PROJECTS.map((item, idx) => (
              <WorkRow
                key={item.slug}
                slug={item.slug}
                title={item.title}
                category={item.category}
                href={item.href}
                external={item.external}
                index={idx}
              />
            ))}
          </ul>
        ) : (
          <div className="columns-1 gap-2 sm:columns-2 lg:columns-3">
            {CRAFT_ITEMS.map((card) => {
              const isLight = card.theme === "light";
              const textColor = isLight ? "#111111" : "#f2f2f2";
              const mutedColor = isLight ? "rgba(17,17,17,0.58)" : "rgba(242,242,242,0.58)";
              return (
                <Link key={card.slug} href={card.href || `/craft/${card.slug}`} className="block">
                  <div
                    className="group relative mb-2 break-inside-avoid overflow-hidden rounded-[6px] border"
                    style={{
                      borderColor: "var(--colors-gray6)",
                      backgroundColor: isLight ? "#f5f5f5" : "#111111",
                    }}
                  >
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.title}
                        loading="lazy"
                        style={{ aspectRatio: String(card.aspect) }}
                        className="block w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                      />
                    ) : (
                      <div className="flex flex-col justify-center p-7" style={{ aspectRatio: String(card.aspect), color: textColor }}>
                        <span className="text-[11px]" style={{ color: mutedColor, fontFamily: "var(--fonts-mono)" }}>
                          {card.badge}
                        </span>
                        <span className="mt-1 text-lg font-medium">{card.title}</span>
                      </div>
                    )}
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between px-3 py-2 text-xs"
                      style={{
                        background: isLight
                          ? "linear-gradient(to top, rgba(255,255,255,0.85), transparent)"
                          : "linear-gradient(to top, rgba(0,0,0,0.65), transparent)",
                      }}
                    >
                      <span style={{ color: textColor }}>{card.title} ↗</span>
                      <span style={{ color: mutedColor }}>{card.date}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
