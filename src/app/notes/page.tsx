import Link from "next/link";
import notesStages from "@/data/notes-stage.json";
import { NOTES } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

// rauno.me/notes 원본 5개 거대 빨간 숫자 + 호버 블롭을 그대로 유지하고 동영님의 학습 지원·이력 5편과 연결했습니다.
export default function NotesPage() {
  return (
    <main className="notes-root" data-route="notes">
      <Minimap />
      <p className="notes-label">Dongyeong’s Field Notes · 학습 지원</p>

      {notesStages.map((stage, idx) => {
        const note = NOTES[idx];
        return (
          <Link
            key={stage.href}
            href={stage.href}
            aria-label={note ? note.title : `Field note #${idx + 1}`}
            className="notes-item"
          >
            <div className="notes-stage" data-stage-index={idx}>
              <div
                className="notes-blob"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: stage.blobSvg }}
              />
              <div
                className="notes-number"
                aria-hidden="true"
                dangerouslySetInnerHTML={{ __html: stage.numberSvg }}
              />
              {note && (
                <span
                  className="pointer-events-none absolute bottom-6 text-xs font-medium tracking-tight"
                  style={{ color: "var(--colors-gray11)" }}
                >
                  0{note.id} · {note.title}
                </span>
              )}
            </div>
          </Link>
        );
      })}
    </main>
  );
}
