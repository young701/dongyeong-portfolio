import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { NOTES } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

// 호버 전까지 주제가 숨겨지던 숫자 UI 대신, 제목과 1줄 요약이 바로 읽히는 에디토리얼 목록으로 개편했습니다.
export default function NotesPage() {
  return (
    <div className="dd-root min-h-screen pb-28">
      <Minimap />

      <div className="dd-container">
        <header className="border-b pb-8" style={{ borderColor: "var(--colors-gray6)" }}>
          <div
            className="text-xs font-medium uppercase tracking-[0.12em]"
            style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
          >
            FIELD NOTES · {NOTES.length} ARTICLES
          </div>
          <h1
            className="mt-2 text-2xl font-medium tracking-tight sm:text-3xl"
            style={{ color: "var(--colors-gray12)" }}
          >
            AX 현장 노트 · 프롬프트 하네스와 검증 기준
          </h1>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
            추상적인 다짐 대신 실제 배포 코드(G1~G5 탈락 게이트, 1만 회 퍼즈 테스트)와 현장 시행착오를 정리한 기록입니다.
          </p>
        </header>

        <ul className="divide-y" style={{ borderColor: "var(--colors-gray6)" }}>
          {NOTES.map((note) => (
            <li key={note.id} style={{ borderColor: "var(--colors-gray6)" }}>
              <Link
                href={`/notes/${note.id}`}
                className="group flex flex-col gap-2 py-6 transition-opacity hover:opacity-75 sm:flex-row sm:items-baseline sm:gap-8"
              >
                <div
                  className="shrink-0 text-xs font-medium sm:w-36"
                  style={{ color: "var(--accent-text)", fontFamily: "var(--fonts-mono)" }}
                >
                  0{note.id} · {note.label}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2
                      className="text-lg font-medium group-hover:underline"
                      style={{ color: "var(--colors-gray12)" }}
                    >
                      {note.title}
                    </h2>
                    <ArrowUpRight className="mt-1 h-4 w-4 shrink-0" style={{ color: "var(--colors-gray9)" }} />
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
                    {note.summary}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
