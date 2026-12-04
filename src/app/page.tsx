"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Minimap, MINIMAP_TRACKER_MAX_X } from "@/components/Minimap";

const FRAME_W = 1200;
const FRAME_H = 720;
const STEP = 1240; // rauno.me 실제 프레임 간격 (1200 + 40)
const TOTAL_FRAMES = 7; // Home + 상단 카테고리 4개(About·Work·Resume·Contact) + 마지막 두 카드
const MAX_SCROLL = (TOTAL_FRAMES - 1) * STEP; // 7440px

// 홈 섹션 카드 4개(About·Work·Resume·Contact):
// 글자가 카드 양옆으로 절대 잘리지 않는 여백 안에서(+halfSlide → -halfSlide) 스프링 슬라이드 모션이 작동하도록 설계합니다.
const SECTION_CARDS = [
  { href: "/about", label: "About", fontSize: 350, frame: 1, halfSlide: 80 },
  { href: "/work", label: "Work", fontSize: 390, frame: 2, halfSlide: 80 },
  { href: "/resume", label: "Resume", fontSize: 285, frame: 3, halfSlide: 70 },
  { href: "/contact", label: "Contact", fontSize: 260, frame: 4, halfSlide: 70 },
] as const;

const SLIDE_CONFIG: Record<number, number> = {
  1: 80,
  2: 80,
  3: 70,
  4: 70,
};

function clamp(v: number, min: number, max: number) {
  return Math.min(Math.max(v, min), max);
}

// 프레임 독립 스프링 적분기: 변화가 멈추면 true(settled)를 반환해 불필요한 루프를 중단합니다.
function stepSpring(
  state: { x: number; v: number },
  target: number,
  stiffness: number,
  damping: number,
  dt: number
): boolean {
  const force = -stiffness * (state.x - target);
  const damp = -damping * state.v;
  state.v += (force + damp) * dt;
  state.x += state.v * dt;
  if (Math.abs(target - state.x) < 0.001 && Math.abs(state.v) < 0.001) {
    state.x = target;
    state.v = 0;
    return true;
  }
  return false;
}

// React 리렌더 0회 · 리플로우 0회 · 네이티브 120Hz 트랙패드 스크롤 기반의 rauno.me 최적화 구현입니다.
export default function DongyeongCloneHome() {
  const [debug, setDebug] = useState(false);
  const [copied, setCopied] = useState(false);

  const mainRef = useRef<HTMLElement>(null);
  const framesRef = useRef<HTMLDivElement>(null);
  const trackerRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const labelRefs = useRef<Array<HTMLDivElement | null>>([]);

  // 모든 애니메이션 상태는 ref로만 관리해 스크롤 중 React 리렌더링을 완전히 제거합니다.
  const baseScaleRef = useRef(0.9);
  const scrollPosRef = useRef(0);
  const axisRef = useRef<"x" | "y" | null>(null);
  const scaleSpring = useRef({ x: 0.9, v: 0 });
  const slideSprings = useRef<Record<number, { x: number; v: number }>>({
    1: { x: 80, v: 0 },
    2: { x: 80, v: 0 },
    3: { x: 70, v: 0 },
    4: { x: 70, v: 0 },
  });
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  const dragging = useRef(false);
  const moved = useRef(false);
  const lastPointerX = useRef(0);

  // GPU transform만 갱신하는 1프레임 렌더 함수 (top 변경·setState 없음)
  const applyTransforms = useCallback((scrollX: number, currentScale: number) => {
    if (framesRef.current) {
      framesRef.current.style.transform = `scale(${currentScale}) translate3d(${-scrollX}px, 0, 0)`;
    }

    const invScale = 1 / Math.max(currentScale, 0.2);
    const yOffset = -28 * invScale;
    for (const el of labelRefs.current) {
      if (!el) continue;
      el.style.transform = `translate3d(0, ${yOffset}px, 0) scale(${invScale})`;
    }

    if (trackerRef.current) {
      const tx = clamp(scrollX / MAX_SCROLL, 0, 1) * MINIMAP_TRACKER_MAX_X;
      trackerRef.current.style.transform = `translate3d(${tx}px, 0, 0)`;
    }
  }, []);

  // 필요할 때만 rAF를 켜고, 스프링이 안정되면 자동으로 멈춰 CPU/GPU를 절약합니다.
  const startLoop = useCallback(() => {
    if (rafRef.current) return;
    lastTimeRef.current = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.004, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const scrollX = scrollPosRef.current;
      const base = baseScaleRef.current;
      const minZoom = Math.min(0.6, base);
      const targetScale = base - (base - minZoom) * clamp(scrollX / 360, 0, 1);

      let allSettled = stepSpring(scaleSpring.current, targetScale, 500, 50, dt);
      applyTransforms(scrollX, scaleSpring.current.x);

      for (const [idxStr, halfSlide] of Object.entries(SLIDE_CONFIG)) {
        const idx = Number(idxStr);
        // 카드가 화면에 들어올 때(+halfSlide)부터 지나갈 때(-halfSlide)까지 잘리지 않는 범위 안에서 부드럽게 슬라이드합니다.
        const start = Math.max(0, (idx - 1) * STEP);
        const end = idx * STEP + STEP * 0.6;
        const progress = clamp((scrollX - start) / Math.max(1, end - start), 0, 1);
        const targetSlide = halfSlide * (1 - 2 * progress);
        const settled = stepSpring(slideSprings.current[idx], targetSlide, 500, 40, dt);
        if (!settled) allSettled = false;

        const el = slideRefs.current[idx];
        if (el) {
          el.style.transform = `translate3d(${slideSprings.current[idx].x}px, 0, 0)`;
        }
      }

      if (allSettled) {
        rafRef.current = 0;
      } else {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [applyTransforms]);

  // 초기화 및 리사이즈
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);

    const updateScale = () => {
      const base = clamp(
        Math.min(window.innerWidth / 1300, window.innerHeight / 1020),
        0.24,
        1
      );
      baseScaleRef.current = base;
      if (scrollPosRef.current === 0) {
        scaleSpring.current.x = base;
        scaleSpring.current.v = 0;
      }
      applyTransforms(scrollPosRef.current, scaleSpring.current.x);
      startLoop();
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => {
      window.removeEventListener("resize", updateScale);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      document.body.style.removeProperty("overflow-x");
      document.body.style.removeProperty("overflow-y");
    };
  }, [applyTransforms, startLoop]);

  // 네이티브 스크롤 직결 (세로·가로 트랙패드 관성 100% 유지)
  useEffect(() => {
    const onScroll = () => {
      const sx = window.scrollX;
      const sy = window.scrollY;

      if (!axisRef.current) {
        if (sx > 0 && sx >= sy) {
          axisRef.current = "x";
          document.body.style.overflowY = "hidden";
        } else if (sy > 0) {
          axisRef.current = "y";
          document.body.style.overflowX = "hidden";
        }
      }

      const raw = axisRef.current === "x" ? sx : sy;
      const clamped = clamp(raw, 0, MAX_SCROLL);
      scrollPosRef.current = clamped;

      if (clamped > 0 && mainRef.current?.getAttribute("data-cancel-animation") !== "true") {
        mainRef.current?.setAttribute("data-cancel-animation", "true");
      }

      // 네이티브 스크롤 프레임과 1:1 동기화하여 지연 없이 즉시 이동
      applyTransforms(clamped, scaleSpring.current.x);
      startLoop();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        const dir = e.key === "ArrowRight" ? 1 : -1;
        const currentIdx = Math.round(scrollPosRef.current / STEP);
        const targetPos = clamp((currentIdx + dir) * STEP, 0, MAX_SCROLL);
        if (axisRef.current === "x") {
          window.scrollTo({ left: targetPos, behavior: "smooth" });
        } else {
          window.scrollTo({ top: targetPos, behavior: "smooth" });
        }
      } else if (e.key.toLowerCase() === "d" && !e.metaKey && !e.ctrlKey) {
        setDebug((prev) => !prev);
      }
    };

    // 트랙패드 가로 스와이프(deltaX)와 마우스 휠 세로 스크롤(deltaY) 모두 오른쪽 이동으로 자연스럽게 연결합니다.
    const onWheel = (e: WheelEvent) => {
      if (axisRef.current === "y" && Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        window.scrollBy({ top: e.deltaX, behavior: "instant" });
      } else if (axisRef.current === "x" && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        window.scrollBy({ left: e.deltaY, behavior: "instant" });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [applyTransforms, startLoop]);

  // 마우스 드래그도 네이티브 스크롤 위치로 연결 (rauno-clone 원본 코드와 동일)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    dragging.current = true;
    moved.current = false;
    lastPointerX.current = e.clientX;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastPointerX.current;
    if (Math.abs(dx) > 4) moved.current = true;
    lastPointerX.current = e.clientX;
    const delta = -dx / Math.max(scaleSpring.current.x, 0.35);
    if (axisRef.current === "x") {
      window.scrollBy({ left: delta, behavior: "instant" });
    } else {
      window.scrollBy({ top: delta, behavior: "instant" });
    }
  };
  const onPointerUp = () => {
    dragging.current = false;
  };

  const guardDragClick = (e: React.MouseEvent) => {
    if (moved.current) e.preventDefault();
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("0.creative33@gmail.com");
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  return (
    <>
      <main
        ref={mainRef}
        className="rauno-index"
        data-sheet="index"
        data-debug={debug ? "true" : "false"}
        data-cancel-animation="false"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {/* 네이티브 스크롤 영역 (rauno.me 원본 index_ghost 구조 1:1 재현) */}
        <div
          aria-hidden="true"
          className="rauno-ghost"
          style={{
            width: `calc(100vw + ${MAX_SCROLL}px)`,
            height: `calc(100vh + ${MAX_SCROLL}px)`,
          }}
        />

        <div
          className="rauno-center"
          style={{
            width: `${FRAME_W}px`,
            height: `${FRAME_H}px`,
          }}
        >
          <div ref={framesRef} className="rauno-frames">
            {/* Frame 0 (left: 0): Main Intro — rauno-clone 원본 원 모션 그래픽 그대로 적용 */}
            <div className="rauno-main-container">
              <div className="rauno-frame" data-variant="main" style={{ left: 0 }}>
                <div className="rauno-sheet rauno-main">
                  <div className="rauno-circle-yellow" aria-hidden="true" />
                  <h1 style={{ position: "relative", zIndex: 1, margin: 0 }}>
                    <span className="rauno-clip" style={{ lineHeight: 1.12 }}>
                      <span
                        style={{
                          animationDelay: "0.18s",
                          fontSize: "128px",
                          fontWeight: 700,
                          letterSpacing: "-0.045em",
                        }}
                      >
                        임동영
                      </span>
                    </span>
                    <span className="rauno-clip" style={{ lineHeight: 1.18, marginTop: "14px" }}>
                      <span
                        style={{
                          animationDelay: "0.32s",
                          fontSize: "88px",
                          fontWeight: 500,
                          letterSpacing: "-0.035em",
                        }}
                      >
                        모두의연구소
                      </span>
                    </span>
                    <span
                      className="rauno-clip"
                      data-offset="true"
                      style={{ lineHeight: 1.18, marginTop: "6px" }}
                    >
                      <span
                        style={{
                          animationDelay: "0.46s",
                          fontSize: "88px",
                          fontWeight: 400,
                          letterSpacing: "-0.035em",
                        }}
                      >
                        보조강사 지원
                      </span>
                    </span>
                  </h1>
                </div>
              </div>
            </div>

            {/* Frame 1~4: 상단 카테고리(About·Work·Resume·Contact) + rauno-clone 프레임 단위 슬라이드 스프링 모션 */}
            {SECTION_CARDS.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                onClick={guardDragClick}
                className="rauno-frame"
                data-variant="slide"
                style={{ left: STEP * card.frame }}
                aria-label={card.label}
              >
                <div
                  ref={(el) => {
                    labelRefs.current[card.frame] = el;
                  }}
                  className="rauno-label"
                >
                  {card.label}
                </div>
                <div className="rauno-sheet">
                  <div
                    ref={(el) => {
                      slideRefs.current[card.frame] = el;
                    }}
                    className="rauno-contents"
                    style={{
                      width: "100%",
                      justifyContent: "center",
                    }}
                  >
                    <h3
                      aria-hidden="true"
                      style={{
                        fontSize: `${card.fontSize}px`,
                        lineHeight: 0.98,
                        letterSpacing: "-0.05em",
                      }}
                    >
                      {card.label}
                    </h3>
                  </div>
                </div>
              </Link>
            ))}

            {/* Frame 5 (left: 6200): Quick Contact (마지막 두 카드 중 첫 번째 — 유지) */}
            <div className="rauno-frame" data-variant="default" style={{ left: STEP * 5 }}>
              <div className="rauno-sheet">
                <div className="rauno-contact">
                  <Link href="/about" data-position="top-left" onClick={guardDragClick}>
                    About
                  </Link>
                  <Link href="/resume" data-position="top-right" onClick={guardDragClick}>
                    Resume
                  </Link>
                  <Link href="/work" data-position="bottom-left" onClick={guardDragClick}>
                    Work
                  </Link>
                  <a
                    href="https://github.com/young701"
                    data-position="bottom-right"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={guardDragClick}
                  >
                    GitHub
                  </a>
                  <button type="button" onClick={handleCopyEmail} aria-label="Copy email">
                    <div className="rauno-email-stack" aria-hidden="true">
                      <span
                        style={{
                          transform: copied ? "translateY(-90px)" : "translateY(0px)",
                          opacity: copied ? 0 : 1,
                        }}
                      >
                        Email
                      </span>
                      <span
                        style={{
                          transform: copied ? "translateY(0px)" : "translateY(90px)",
                          opacity: copied ? 1 : 0,
                        }}
                      >
                        Copied
                      </span>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Frame 6 (left: 7440): Yellow Manifesto (마지막 두 카드 중 두 번째 — 유지) */}
            <div className="rauno-frame" data-variant="default" style={{ left: STEP * 6 }}>
              <div className="rauno-sheet-yellow">
                <div className="rauno-yellow-content">
                  <p>
                    Make it fast. <br />
                    Make it beautiful. <br />
                    Make it consistent. <br />
                    Make it carefully. <br />
                    Make it timeless. <br />
                    Make it soulful. <br />
                    Make it.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 정중앙 십자선 (클릭 시 와이어프레임 디버그 토글) */}
        <button
          type="button"
          className="rauno-cross"
          onClick={() => setDebug((prev) => !prev)}
          aria-label="Toggle wireframe debug mode"
          title="Click or press D for wireframe mode"
        >
          <svg width="20" height="20" viewBox="0 0 30 30" fill="none" aria-hidden="true">
            <line x1="14.75" y1="0" x2="14.75" y2="30" stroke="white" strokeWidth="1.5" />
            <line y1="14.25" x2="30" y2="14.25" stroke="white" strokeWidth="1.5" />
          </svg>
        </button>
      </main>

      <Minimap trackerRef={trackerRef} />
    </>
  );
}
