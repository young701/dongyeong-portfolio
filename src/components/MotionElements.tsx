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

// 콤보박스와 AI 입력 칩은 데이터 전송 없이 직접 만져볼 수 있는 카드 미리보기입니다.
function ClassifierPreview() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const choices = ["수업 자료", "매거진 기획", "이미지 레퍼런스", "지원서"];
  const filtered = choices.filter(choice => choice.includes(query));
  const choose = (value: string) => { setQuery(value); setOpen(false); };
  return <div className="classifier-preview">
    <label htmlFor="classifier-demo">폴더 분류 미리보기</label>
    <div className="classifier-control">
      <input id="classifier-demo" role="combobox" aria-autocomplete="list" aria-expanded={open} aria-controls="classifier-options" aria-activedescendant={open && filtered[active] ? `folder-option-${active}` : undefined} placeholder="자료 찾기" value={query}
        onChange={event => { setQuery(event.target.value); setActive(0); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); setActive(i => (i + (event.key === "ArrowDown" ? 1 : -1) + Math.max(1, filtered.length)) % Math.max(1, filtered.length)); }
          if (event.key === "Enter" && filtered[active]) { event.preventDefault(); choose(filtered[active]); }
          if (event.key === "Escape") setOpen(false);
        }} />
      <span aria-hidden="true">⌄</span>
    </div>
    {open && <ul id="classifier-options" role="listbox" aria-label="분류 폴더">{filtered.length ? filtered.map((choice, i) => <li key={choice} id={`folder-option-${i}`} role="option" aria-selected={i === active} onPointerDown={event => event.preventDefault()} onClick={() => choose(choice)}>{choice}</li>) : <li role="option" aria-selected={false}>일치하는 폴더 없음</li>}</ul>}
  </div>;
}

function AgentPreview() {
  const [step, setStep] = useState(0);
  return <div className="agent-preview">
    <div className="pixel-coffee" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 6h12v2h4v8h-4v3H5zm12 4v4h2v-4z" fill="currentColor" /><path d="M7 21h12v2H7z" fill="currentColor" /><path d="M8 0v4m5-4v4" stroke="currentColor" strokeWidth="2" /></svg></div>
    <button type="button" className="agent-chip" onClick={() => setStep(i => (i + 1) % 3)}><Sparkles size={17} aria-hidden="true" /><span>{["원두 사진 살펴보기", "특징 · 향미 읽기", "내 커피 기록하기"][step]}</span><span className="agent-chip-key">↵</span></button>
    <span className="agent-demo-label">Brewit · 흐름 미리보기</span>
  </div>;
}

function DiagramPreview() {
  return <div className="diagram-preview" aria-hidden="true"><svg viewBox="0 0 300 230"><g fill="none" stroke="currentColor" strokeWidth="1"><path d="M45 60L150 35L250 90L210 185L85 180Z M45 60L210 185M85 180L150 35L250 90L45 60" /><ellipse cx="150" cy="115" rx="112" ry="43" transform="rotate(-20 150 115)" /></g><g fill="var(--motion-orange)"><circle cx="45" cy="60" r="10" /><circle cx="250" cy="90" r="10" /><circle cx="85" cy="180" r="7" /><circle className="diagram-orbit" cx="150" cy="35" r="9" /></g><g fill="var(--sheet-bg)" stroke="currentColor"><circle cx="150" cy="35" r="5" /><circle cx="210" cy="185" r="7" /></g></svg></div>;
}

// 실제 프로젝트 화면과 핵심 단어를 움직이는 카드로 구성합니다. 외부 제작자의 작품을 본인 실적으로 넣지 않습니다.
function ProjectPreview({ project, index }: { project: DongyeongProject; index: number }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => { element.dataset.playing = String(entry.isIntersecting); }, { rootMargin: "100px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const kind = project.slug === "3d-book-portfolio" ? "books" : project.slug === "instant-frame" ? "photo" : project.slug === "matong-ledger" ? "phone" : project.slug === "poster-grid-analyzer" ? "posters" : project.slug === "brewit" ? "agent" : project.slug === "drive-file-classifier" ? "combo" : project.slug === "stadium-goods-planning" ? "diagram" : project.tier === "lab" ? "stickers" : "system";
  return <div ref={host} className={`project-motion-preview motion-kind-${kind}`} data-playing="false" style={{ "--preview-index": index } as CSSProperties}>
    {kind === "combo" ? <ClassifierPreview /> : kind === "agent" ? <AgentPreview /> : kind === "diagram" ? <DiagramPreview /> : kind === "stickers" ? <div className="preview-stickers" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <span key={i} style={{ "--sticker": i, "--angle": `${(i * 29 % 66) - 33}deg`, left: `${10 + (i * 19 % 51)}%`, top: `${14 + (i * 17 % 53)}%` } as CSSProperties}>{project.tags[i % project.tags.length]}</span>)}</div> : kind === "system" ? <div className="preview-system" aria-hidden="true"><span className="system-badge"><i />{"Workflow"}</span><div className="system-cloud">{[...project.tags, ...project.flowSteps].map((tag, i) => <span key={tag} style={{ "--word": i, left: `${12 + i * 13 % 55}%`, top: `${26 + i * 17 % 48}%` } as CSSProperties}>{tag}</span>)}</div></div> : kind === "posters" ? <div className="preview-posters" aria-hidden="true">{["GRID", "IMAGE", "RATIO", "DESIGN"].map((word, i) => <div key={word} style={{ "--poster": i } as CSSProperties}><span>{word}</span><div className="poster-grid-lines" /><i /></div>)}</div> : <div className={`preview-image-stack ${kind}`} aria-hidden="true">{[0, 1, 2].map(i => <img key={i} src={project.image} alt="" loading="lazy" style={{ "--layer": i } as CSSProperties} />)}</div>}
    <div className="preview-caption"><span>{project.tier === "lab" ? "Colab Lab" : project.tags[0]}</span><span>{project.year}</span></div>
  </div>;
}

export function ProjectGallery({ projects }: { projects: DongyeongProject[] }) {
  return <div className="motion-gallery">{projects.map((project, index) => <article key={project.slug} className="motion-gallery-card" style={{ "--card": index } as CSSProperties}>
    <ProjectPreview project={project} index={index} /><Link href={projectHref(project)} aria-label={`${project.title} 상세 보기`}><div className="gallery-card-caption"><h2>{project.title}</h2><p>{project.oneLiner}</p></div></Link>
    <Link className="gallery-production-link" href={projectHref(project)}>{project.liveUrl ? "제작 과정 · 실제 앱 보기" : "제작 과정 보기"}<ArrowRight aria-hidden="true" size={17} /></Link>
  </article>)}</div>;
}
