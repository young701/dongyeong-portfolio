"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { PROJECTS, type DongyeongProject } from "@/data/dongyeong";


function toProjectHref(title: string) { const project=PROJECTS.find(p=>p.title===title); return project?.href && !project.external ? project.href : `/projects/${project?.slug}`; }

// rauno.me/projects 원본 JS(pages/projects-*.js)의 실제 텍스트 스크램블 모션(iterations: 10, fps: 30)을 1:1 재현합니다.
function scrambleText(
  el: HTMLElement | null,
  originalText: string,
  iterations = 10,
  fps = 30
) {
  if (!el) return () => {};
  const chars = originalText.split("");
  const types: Array<"space" | "lower" | "upper" | "symbol"> = [];
  const indices: number[] = [];

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (/\s/.test(ch)) {
      types[i] = "space";
    } else if (/[a-z]/.test(ch)) {
      types[i] = "lower";
      indices.push(i);
    } else if (/[A-Z]/.test(ch)) {
      types[i] = "upper";
      indices.push(i);
    } else {
      types[i] = "symbol";
      indices.push(i);
    }
  }

  const pick = (t: "lower" | "upper" | "symbol") => {
    const pool =
      t === "lower"
        ? "abcdefghijklmnopqrstuvwxyz0123456789"
        : t === "upper"
          ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
          : ",.?/\\(^)![]{}*&^%$#'\"";
    return pool[Math.floor(Math.random() * pool.length)];
  };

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
      if (p < frame + iterations) {
        out[idx] = pick(types[idx] as "lower" | "upper" | "symbol");
      } else {
        out[idx] = "";
      }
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

function ProjectRow({
  title,
  year,
  index,
}: {
  title: string;
  year: string;
  index: number;
}) {
  const titleRef = useRef<HTMLSpanElement>(null);
  const yearRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      const stopTitle = scrambleText(titleRef.current, title, 10, 30);
      const stopYear = scrambleText(yearRef.current, year, 10, 30);
      cleanupRef.current = () => {
        stopTitle();
        stopYear();
      };
    }, index * 100);

    const cleanupRef = { current: () => {} };
    return () => {
      clearTimeout(startTimer);
      cleanupRef.current();
    };
  }, [title, year, index]);

  const handleHover = () => {
    scrambleText(titleRef.current, title, 6, 36);
  };

  return (
    <li
      className="opacity-0 transition-opacity duration-300 group-hover/list:opacity-35 hover:!opacity-100"
      style={{
        animation: `fadeFrames 0.35s ease ${index * 0.1}s forwards`,
      }}
    >
      <Link
        href={toProjectHref(title)}
        onMouseEnter={handleHover}
        className="flex items-center gap-4 py-2 text-[16px]"
      >
        <span
          ref={titleRef}
          className="shrink-0"
          style={{ color: "var(--colors-gray12)" }}
        >
          {title}
        </span>
        <span
          className="h-px flex-1"
          style={{ backgroundColor: "var(--colors-gray6)" }}
          aria-hidden="true"
        />
        <span
          ref={yearRef}
          className="shrink-0 text-[14px] tabular-nums"
          style={{
            color: "var(--colors-gray11)",
            fontFamily: "var(--fonts-mono)",
          }}
        >
          {year}
        </span>
      </Link>
    </li>
  );
}

// 원본의 스크램블·행 간격·제목/선/연도 배치를 그대로 사용합니다.
export function OriginalProjectList({projects=PROJECTS}:{projects?:DongyeongProject[]}) { return <ul className="group/list mx-auto flex flex-col gap-[28px] py-10">{projects.map((item,idx)=><ProjectRow key={item.slug} title={item.title} year={item.year} index={idx}/>)}</ul>; }
