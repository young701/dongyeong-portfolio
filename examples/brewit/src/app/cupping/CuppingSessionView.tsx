"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { CuppingResults } from "@/components/CuppingResults";
import { blankRows as newRows, scoreComplete } from "@/lib/cupping-draft";
import { CuppingScoreEditor } from "@/components/CuppingScoreEditor";
import { useCuppingDraft } from "@/components/useCuppingDraft";
import { addLocalCuppingEntry, getLocalCuppingSession, subscribeLocalCupping } from "@/lib/cupping-local";
import type { CuppingEntry, CuppingSession, Cva } from "@/lib/types";



export function CuppingSessionView({ sessionId }: { sessionId: string }) {
  const [session, setSession] = useState<CuppingSession | null>(null);
  const [entries, setEntries] = useState<CuppingEntry[]>([]);
  const [missing, setMissing] = useState(false);
  const { who, setWho, rows, setRows, draftStatus } = useCuppingDraft(sessionId, session?.samples.length ?? 0);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const refresh = () => {
      const value = getLocalCuppingSession(sessionId);
      setSession(value?.session ?? null);
      setEntries(value?.entries ?? []);
      setMissing(!value);
    };
    refresh();
    return subscribeLocalCupping(refresh);
  }, [sessionId]);

  const entryCountLabel = useMemo(() => `현재 ${entries.length}명의 점수가 모였습니다.`, [entries.length]);

  function setScore(rowIndex: number, key: keyof Cva, value: number) {
    setRows((current) => current.map((row, index) => index === rowIndex ? { ...row, cva: { ...row.cva, [key]: value } } : row));
  }

  function setNotes(rowIndex: number, notes: string) {
    setRows((current) => current.map((row, index) => index === rowIndex ? { ...row, notes } : row));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rows.length || !rows.every((row) => scoreComplete(row.cva))) { setMessage("모든 샘플의 8개 항목을 평가해 주세요. 미평가 항목은 점수로 제출되지 않습니다."); return; }
    if (!session) return;
    const entry = addLocalCuppingEntry({ sessionId: session.id, who, rows });
    if (!entry) {
      setMessage("이름을 입력하고 모든 샘플을 확인해 주세요. 브라우저 저장 공간도 필요합니다.");
      return;
    }
    setWho("");
    setRows(newRows(session.samples.length));
    setMessage("점수를 제출했어요. 아래 집계 결과에 바로 반영되었습니다.");
  }

  if (missing && !session) {
    return (
      <section className="px-[var(--pad)] pt-7" aria-live="polite">
        <div className="rounded-[24px] border border-hair bg-g10 p-5">
          <h2 className="m-0 text-[17px] font-semibold">이 커핑 세션을 찾지 못했어요.</h2>
          <p className="mt-2 text-[13px] leading-[1.6] text-mute">세션은 만든 브라우저에만 저장됩니다.</p>
          <Link href="/cupping" className="mt-4 inline-flex rounded-full bg-accent px-4 py-3 text-[13px] font-semibold text-on-accent">커핑 목록으로</Link>
        </div>
      </section>
    );
  }

  if (!session) return <p className="px-[var(--pad)] py-12 text-center text-[13px] text-mute">커핑 세션을 불러오는 중…</p>;

  return (
    <div className="px-[var(--pad)] pt-4 pb-8">
      <section className="rounded-[24px] border border-hair bg-g10 p-5" aria-labelledby="session-name">
        <p className="m-0 text-[12px] font-semibold text-mute">이 기기에 저장된 세션</p>
        <h2 id="session-name" className="m-0 mt-2 text-[22px] font-bold tracking-[-.6px] text-ink">{session.name}</h2>
        <p className="mt-2 text-[13px] text-mute">{session.date ?? "날짜 미정"}{session.place ? ` · ${session.place}` : ""} · 샘플 {session.samples.join(" · ")}</p>
        <p className="mt-4 border-t border-hair pt-3 text-[12px] leading-[1.55] text-body">점수는 이 브라우저에만 저장됩니다. 여러 사람이 함께 입력하려면 같은 기기에서 차례로 제출해 주세요.</p>
      </section>

      <form onSubmit={submit} className="mt-7" aria-describedby="entry-count">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="m-0 text-[17px] font-semibold tracking-[-.35px]">점수 제출</h2>
          <span id="entry-count" className="text-[12px] text-mute" aria-live="polite">{entryCountLabel}</span>
        </div>
        <label className="mt-4 block text-[13px] font-semibold text-body">
          참가자 이름
          <input className="mt-2 min-h-[52px] w-full rounded-[16px] border border-hair bg-g10 px-4 py-3 text-[15px] text-ink outline-none placeholder:text-faint focus:border-accent" value={who} onChange={(event) => { setWho(event.target.value); setMessage(""); }} placeholder="예: 민지" maxLength={40} required />
        </label>

        <p className="mt-3 text-[12px] text-mute" role="status">{draftStatus}</p>
        <CuppingScoreEditor samples={session.samples} rows={rows} onScore={setScore} onNotes={setNotes} />
        {message && <p className="mt-4 rounded-in bg-accent-soft px-3.5 py-3 text-[13px] text-body" role="status" aria-live="polite">{message}</p>}
        <button type="submit" className="pressable mt-6 min-h-[54px] w-full rounded-full bg-accent px-5 text-[14px] font-bold text-on-accent active:bg-accent-press">점수 제출하고 결과 보기</button>
      </form>

      <section className="mt-8" aria-label="집계 결과">
        <CuppingResults session={session} initialEntries={entries} localOnly />
      </section>
    </div>
  );
}
