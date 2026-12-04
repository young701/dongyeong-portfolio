"use client";

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { ArrowRight, Braces, Database, Network, Orbit, Sparkles } from "lucide-react";
import { PROFILE, type DongyeongProject } from "@/data/dongyeong";

// 원본의 사방 링크·중앙 복사 모션을 실제 포트폴리오 주소에 연결합니다.
export function ContactSheet({ onLinkClick }: { onLinkClick?: (event: MouseEvent) => void }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const copy = async (event: MouseEvent) => {
    onLinkClick?.(event);
    if (event.defaultPrevented) return;
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setStatus("copied");
    } catch { setStatus("failed"); }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), 2000);
  };
  return (
    <div className="rauno-contact restored-contact">
      <Link href="/about" data-position="top-left" onClick={onLinkClick}>About</Link>
      <Link href="/resume" data-position="top-right" onClick={onLinkClick}>Resume</Link>
      <Link href="/work" data-position="bottom-left" onClick={onLinkClick}>Work</Link>
      <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" data-position="bottom-right" onClick={onLinkClick}>GitHub</a>
      <div className="contact-center">
        <button type="button" onClick={copy} aria-label="이메일 주소 복사" className="contact-copy">
          <span className="rauno-email-stack" aria-hidden="true" data-state={status}>
            <span className="contact-email-idle">Email<span className="contact-plus">＋</span></span>
            <span className="contact-email-result">{status === "failed" ? "다시 시도" : "Copied"}</span>
          </span>
        </button>
        <a href={`mailto:${PROFILE.email}`} className="contact-address" onClick={onLinkClick}>{PROFILE.email}</a>
      </div>
      <span className="sr-only" role="status">{status === "copied" ? "이메일 주소가 복사되었습니다." : status === "failed" ? "복사하지 못했습니다. 아래 이메일 주소를 이용해 주세요." : ""}</span>
    </div>
  );
}

const MANIFESTO = ["Make it clear.", "Make it useful.", "Make it beautiful.", "Make it carefully.", "Make it verifiable.", "Make it together.", "Make it."];
export function ManifestoSheet() {
  return <div className="restored-manifesto" aria-label="제작 원칙">{MANIFESTO.map((line, i) => <p key={line} style={{ "--line": i } as CSSProperties}>{line}</p>)}</div>;
}

// 볼드 카피(주요 제목) 왼쪽에 고정되어 있다가, 스크롤해 다음 볼드 카피에 도달하면 부드럽게 따라가 고정되는 단일 작은 원입니다.
// 문서 좌표(position: absolute)에 배치해 현재 읽는 구간의 볼드 카피 옆에 흔들림 없이 고정됩니다.
export function ReadingScan(_props?: { target?: string; label?: string }) {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    let lastActive: HTMLElement | null = null;

    const getHeadings = (): HTMLElement[] => {
      const nodes = document.querySelectorAll<HTMLElement>(
        ".dd-container h1, .dd-container h2, .dd-sheet h1, .dd-sheet h2, article h1, article h2"
      );
      return Array.from(nodes).filter((el) => el.offsetParent !== null && el.getBoundingClientRect().height > 0);
    };

    const positionAt = (heading: HTMLElement, instant = false) => {
      const el = dotRef.current;
      if (!el) return;
      const rect = heading.getBoundingClientRect();
      const parent = el.offsetParent as HTMLElement | null;
      const parentTop = parent ? parent.getBoundingClientRect().top : -window.scrollY;
      const parentLeft = parent ? parent.getBoundingClientRect().left : -window.scrollX;
      const y = rect.top - parentTop + Math.min(rect.height * 0.5, 22) - 6;
      const x = Math.max(12, rect.left - parentLeft - 32);
      if (instant) {
        el.style.transition = "none";
      } else {
        el.style.transition = "transform 0.38s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease";
      }
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.style.opacity = "1";
    };

    const update = (instant = false) => {
      raf = 0;
      const headings = getHeadings();
      if (!headings.length) return;

      // 뷰포트 상단 38% 지점을 기준으로 현재 활성 볼드 카피를 선택합니다.
      const anchorY = window.innerHeight * 0.38;
      let active = headings[0];
      for (const h of headings) {
        if (h.getBoundingClientRect().top <= anchorY) {
          active = h;
        } else {
          break;
        }
      }

      if (instant || active !== lastActive) {
        lastActive = active;
        positionAt(active, instant);
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => update(false));
    };
    const onResize = () => {
      if (!raf) raf = requestAnimationFrame(() => update(true));
    };

    update(true);
    const initRaf = requestAnimationFrame(() => update(true));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(initRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <div ref={dotRef} className="reading-scroll-dot print-hide" aria-hidden="true" />;
}

const STACK = [{ label: "Python", Icon: Braces }, { label: "FastAPI", Icon: Network }, { label: "Apify", Icon: Orbit }, { label: "Gemini", Icon: Sparkles }, { label: "SQLite", Icon: Database }];
export function ToolTiles() {
  return <div className="tool-tiles" aria-label="대시보드에 사용한 기술">{STACK.map(({ label, Icon }, i) => <div key={label} className="tool-tile" style={{ "--tile": i } as CSSProperties}><Icon strokeWidth={1.25} aria-hidden="true" /><span>{label}</span></div>)}</div>;
}

// 읽을 수 있는 원문은 유지하고, 시각적 복제본에만 스크램블(문자 전환)을 적용합니다.
export function ScrambleTitle({ text }: { text: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const start = () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cancelAnimationFrame(raf.current);
    const begin = performance.now();
    const tick = (now: number) => {
      const t = (now - begin) / 540;
      if (t >= 1) { if (el.current) el.current.textContent = text; return; }
      if (el.current) el.current.textContent = [...text].map((char, i) => {
        if (/\s/.test(char) || i / text.length < t) return char;
        const pool = /[가-힣]/.test(char) ? "만들고확인하며함께배우기" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        return pool[(i * 7 + Math.floor(t * 24)) % pool.length];
      }).join("");
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  return <span className="scramble-title" onPointerEnter={start} onFocus={start}><span className="sr-only">{text}</span><span ref={el} aria-hidden="true">{text}</span></span>;
}

function projectHref(project: DongyeongProject) {
  return project.href && !project.external ? project.href : `/projects/${project.slug}`;
}

export function ProjectList({ projects }: { projects: DongyeongProject[] }) {
  return <ul className="motion-project-list">{projects.map(project => <li key={project.slug}>
    <Link href={projectHref(project)} className="motion-project-row">
      <div className="project-rule-row"><ScrambleTitle text={project.title} /><span className="project-rule" aria-hidden="true" /><span className="project-year">{project.year}</span></div>
      <p className="project-row-summary">{project.oneLiner}</p>
    </Link>
  </li>)}</ul>;
}

