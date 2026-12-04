"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PROFILE } from "@/data/dongyeong";
import svgs from "@/data/svgs.json";
import { Minimap, MINIMAP_TRACKER_MAX_X } from "@/components/Minimap";

const FRAME_W = 1200;
const FRAME_H = 720;
const STEP = 1240; // rauno.me 실제 프레임 간격 (1200 + 40)
const TOTAL_FRAMES = 8;
const MAX_SCROLL = (TOTAL_FRAMES - 1) * STEP; // 8680px

// rauno-index.js 실제 slide 시트별 최대 이동량(px)
const SLIDE_CONFIG: Record<number, number> = {
  1: 527, // AX (DD + 주황 원)
  2: 330, // Craft
  4: 1373, // Projects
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
    1: { x: 0, v: 0 },
    2: { x: 0, v: 0 },
    4: { x: 0, v: 0 },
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

      const slideStep = STEP / 3;
      for (const [idxStr, maxSlide] of Object.entries(SLIDE_CONFIG)) {
        const idx = Number(idxStr);
        const threshold = slideStep * idx;
        const targetSlide =
          scrollX <= 0 ? 0 : scrollX > threshold ? -clamp(scrollX - threshold, 0, maxSlide) : 0;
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
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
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

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [applyTransforms, startLoop]);

  // 마우스 드래그도 네이티브 스크롤 위치로 연결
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
            {/* Frame 0 (left: 0): Main Intro */}
            <div className="rauno-main-container">
              <div className="rauno-frame" data-variant="main" style={{ left: 0 }}>
                <div className="rauno-sheet rauno-main">
                  <div className="rauno-circle-yellow" aria-hidden="true" />
                  <h1 style={{ position: "relative", zIndex: 1 }}>
                    {[
                      { text: "Dongyeong Lim", offset: false, delay: "0.2s" },
                      { text: "AI · Media", offset: true, delay: "0.3s" },
                      { text: "Design", offset: false, delay: "0.4s" },
                      { text: "& Technology", offset: true, delay: "0.5s" },
                      { text: "Dankook University", offset: false, delay: "0.6s" },
                      { text: "Advertising & PR", offset: true, delay: "0.7s" },
                    ].map((line) => (
                      <span
                        key={line.text}
                        className="rauno-clip"
                        data-offset={line.offset ? "true" : "false"}
                      >
                        <span style={{ animationDelay: line.delay }}>{line.text}</span>
                      </span>
                    ))}
                  </h1>
                </div>
              </div>
            </div>

            {/* Frame 1 (left: 1240): AX (slide max: 527px) */}
            <Link
              href="/devouring-details"
              onClick={guardDragClick}
              className="rauno-frame"
              data-variant="slide"
              style={{ left: STEP * 1 }}
              aria-label="AX"
            >
              <div
                ref={(el) => {
                  labelRefs.current[1] = el;
                }}
                className="rauno-label"
              >
                AX
              </div>
              <div className="rauno-sheet">
                <div
                  ref={(el) => {
                    slideRefs.current[1] = el;
                  }}
                  className="rauno-contents"
                >
                  <h3 aria-hidden="true">DD</h3>
                  <div className="rauno-circle-orange" />
                </div>
              </div>
            </Link>

            {/* Frame 2 (left: 2480): Craft (slide max: 330px) */}
            <Link
              href="/craft"
              onClick={guardDragClick}
              className="rauno-frame"
              data-variant="slide"
              style={{ left: STEP * 2 }}
              aria-label="Craft"
            >
              <div
                ref={(el) => {
                  labelRefs.current[2] = el;
                }}
                className="rauno-label"
              >
                Craft
              </div>
              <div className="rauno-sheet">
                <div
                  ref={(el) => {
                    slideRefs.current[2] = el;
                  }}
                  className="rauno-contents"
                >
                  <h3 aria-hidden="true">Craft</h3>
                </div>
              </div>
            </Link>

            {/* Frame 3 (left: 3720): History of Software Design */}
            <Link
              href="/history-of-software-design"
              onClick={guardDragClick}
              className="rauno-frame"
              data-variant="default"
              style={{ left: STEP * 3 }}
              aria-label="History of Software Design"
            >
              <div
                ref={(el) => {
                  labelRefs.current[3] = el;
                }}
                className="rauno-label"
              >
                History of Software Design
              </div>
              <div className="rauno-sheet">
                <div
                  className="rauno-center-svg"
                  dangerouslySetInnerHTML={{ __html: svgs.history }}
                />
              </div>
            </Link>

            {/* Frame 4 (left: 4960): Projects (slide max: 1373px) */}
            <Link
              href="/projects"
              onClick={guardDragClick}
              className="rauno-frame"
              data-variant="slide"
              style={{ left: STEP * 4 }}
              aria-label="Projects"
            >
              <div
                ref={(el) => {
                  labelRefs.current[4] = el;
                }}
                className="rauno-label"
              >
                Projects
              </div>
              <div className="rauno-sheet">
                <div
                  ref={(el) => {
                    slideRefs.current[4] = el;
                  }}
                  className="rauno-contents"
                >
                  <h3 aria-hidden="true">Projects</h3>
                </div>
              </div>
            </Link>

            {/* Frame 5 (left: 6200): Field Notes */}
            <Link
              href="/notes"
              onClick={guardDragClick}
              className="rauno-frame"
              data-variant="default"
              style={{ left: STEP * 5 }}
              aria-label="Field Notes"
            >
              <div
                ref={(el) => {
                  labelRefs.current[5] = el;
                }}
                className="rauno-label"
              >
                Field Notes
              </div>
              <div className="rauno-sheet">
                <div
                  className="rauno-center-svg"
                  dangerouslySetInnerHTML={{ __html: svgs.fieldNotes }}
                />
              </div>
            </Link>

            {/* Frame 6 (left: 7440): Contact */}
            <div className="rauno-frame" data-variant="default" style={{ left: STEP * 6 }}>
              <div className="rauno-sheet">
                <div className="rauno-contact">
                  <a
                    href="/about"
                    data-position="top-left"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={guardDragClick}
                  >
                    About
                  </a>
                  <a
                    href="/resume"
                    data-position="top-right"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={guardDragClick}
                  >
                    Resume
                  </a>
                  <a
                    href="/work"
                    data-position="bottom-left"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={guardDragClick}
                  >
                    Work
                  </a>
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

            {/* Frame 7 (left: 8680): Yellow Manifesto */}
            <div className="rauno-frame" data-variant="default" style={{ left: STEP * 7 }}>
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
