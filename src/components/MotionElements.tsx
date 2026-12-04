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

// 문서 스크롤과 함께 움직이는 스캔라인입니다. 스크롤 이벤트를 프레임당 한 번만 반영합니다.
export function ReadingScan({ target = "#scope", label = "검증 범위 보기" }: { target?: string; label?: string }) {
  const scan = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const distance = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const progress = Math.max(0, Math.min(1, scrollY / distance));
      if (scan.current) scan.current.style.transform = `translate3d(0, ${Math.min(212, innerHeight * 0.28) + progress * Math.min(340, innerHeight * 0.45)}px, 0)`;
      raf = 0;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    return () => { removeEventListener("scroll", schedule); removeEventListener("resize", schedule); cancelAnimationFrame(raf); };
  }, []);
  return <>
    <div ref={scan} className="reading-scan print-hide" aria-label="읽기 위치" style={{ transform: "translate3d(0, 212px, 0)" }}>
      <a href="#architecture" className="reading-dot" aria-label="상세 목차로 이동"/><div className="reading-scan-line" aria-hidden="true" /><a href={target}>{label}</a>
    </div>
    <aside className="reading-ruler print-hide" aria-hidden="true">{Array.from({ length: 42 }, (_, i) => <i key={i} data-major={i % 6 === 5} />)}</aside>
  </>;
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

