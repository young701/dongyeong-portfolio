"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";

interface MinimapProps {
  trackerRef?: React.RefObject<HTMLDivElement | null>;
}

export const MINIMAP_TOTAL_LINES = 20;
export const MINIMAP_TRACKER_MAX_X = (MINIMAP_TOTAL_LINES - 1) * 10 - 30; // 160px

// 상단 미니맵: 홈에서는 20눈금 스크롤 트래커, 서브페이지에서는 Index / About / Work / Resume / Contact 바로가기
export function Minimap({ trackerRef }: MinimapProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const isIndex = pathname === "/";

  const isWork =
    pathname.startsWith("/work") ||
    pathname.startsWith("/projects") ||
    pathname.startsWith("/craft");

  const isAbout = pathname.startsWith("/about") || pathname.startsWith("/notes");

  return (
    <>
      <div className="rauno-minimap" aria-label="Minimap Navigation">
        {Array.from({ length: MINIMAP_TOTAL_LINES }).map((_, i) => (
          <div
            key={i}
            className="rauno-minimap-line"
            style={{ opacity: isIndex && i < 3 ? 0.35 : 1 }}
          />
        ))}

        {isIndex ? (
          <div
            ref={trackerRef}
            className="rauno-minimap-tracker"
            style={{ transform: "translate3d(0px, 0, 0)" }}
            aria-hidden="true"
          />
        ) : (
          <>
            <Link
              href="/"
              className="rauno-minimap-tracker"
              data-active="false"
              style={{ transform: "translate3d(0px, 0, 0)" }}
              title="Index"
              aria-label="Index"
            />
            <Link
              href="/about"
              className="rauno-minimap-tracker"
              data-active={isAbout ? "true" : "false"}
              style={{ transform: "translate3d(40px, 0, 0)" }}
              title="About"
              aria-label="About"
            />
            <Link
              href="/work"
              className="rauno-minimap-tracker"
              data-active={isWork ? "true" : "false"}
              style={{ transform: "translate3d(80px, 0, 0)" }}
              title="Work"
              aria-label="Work"
            />
            <Link
              href="/resume"
              className="rauno-minimap-tracker"
              data-active={pathname.startsWith("/resume") ? "true" : "false"}
              style={{ transform: "translate3d(120px, 0, 0)" }}
              title="Resume (이력서)"
              aria-label="Resume"
            />
            <Link
              href="/contact"
              className="rauno-minimap-tracker"
              data-active={pathname.startsWith("/contact") ? "true" : "false"}
              style={{ transform: "translate3d(160px, 0, 0)" }}
              title="Contact"
              aria-label="Contact"
            />
          </>
        )}
      </div>

      {/* 우상단 미니 다크/라이트 토글 (단축키 T) */}
      <button
        type="button"
        onClick={toggleTheme}
        title="Toggle Theme (T)"
        aria-label="Toggle dark or light theme"
        className="fixed right-5 top-5 z-50 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] transition-opacity hover:opacity-75"
        style={{
          borderColor: "var(--colors-gray6)",
          backgroundColor: "var(--sheet-bg)",
          color: "var(--colors-gray11)",
          fontFamily: "var(--fonts-mono)",
        }}
      >
        {theme === "dark" ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
        <span>{theme === "dark" ? "LIGHT" : "DARK"}</span>
      </button>
    </>
  );
}
