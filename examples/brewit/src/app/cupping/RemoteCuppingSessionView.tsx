"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CuppingResults } from "@/components/CuppingResults";
import { blankRows as newRows, scoreComplete } from "@/lib/cupping-draft";
import { CuppingScoreEditor } from "@/components/CuppingScoreEditor";
import { useCuppingDraft } from "@/components/useCuppingDraft";
import { createLocalCuppingSession } from "@/lib/cupping-local";
import { createClient } from "@/lib/supabase/client";
import type { CuppingEntry, CuppingSession, Cva } from "@/lib/types";

type RemoteEntryRow = { id: string; session_id: string; user_id: string | null; who: string; rows: CuppingEntry["rows"]; created_at: string };


function entryFromRow(row: RemoteEntryRow): CuppingEntry {
  return {
    id: row.id,
    sessionId: row.session_id,
    userId: row.user_id,
    who: row.who,
    rows: row.rows,
    createdAt: row.created_at,
  };
}

/** Client boundary for an authenticated Supabase participant submission. */
export function RemoteCuppingSessionView({
  session,
  initialEntries,
}: {
  session: CuppingSession;
  initialEntries: CuppingEntry[];
}) {
  const router = useRouter();
  const [entries, setEntries] = useState(initialEntries);
  const { who, setWho, rows, setRows, draftStatus } = useCuppingDraft(session.id, session.samples.length);
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    const sb = createClient();
    void sb.auth.getUser().then(({ data, error }) => {
      if (active) setAuthenticated(!error && Boolean(data.user));
    });
    return () => { active = false; };
  }, []);

  const entryCountLabel = useMemo(() => `현재 ${entries.length}명의 점수가 모였습니다.`, [entries.length]);

  function setScore(rowIndex: number, key: keyof Cva, value: number) {
    setRows((current) => current.map((row, index) => index === rowIndex
      ? { ...row, cva: { ...row.cva, [key]: value } }
      : row));
  }

  function setNotes(rowIndex: number, notes: string) {
    setRows((current) => current.map((row, index) => index === rowIndex ? { ...row, notes } : row));
  }

  function startLocalFallback() {
    const local = createLocalCuppingSession({
      name: session.name,
      date: session.date ?? "",
      place: session.place ?? "",
      samples: session.samples,
    });
    if (!local) {
      setMessage("로컬 커핑을 만들지 못했어요. 브라우저 저장 공간을 확인해 주세요.");
      return;
    }
    router.push(`/cupping/${local.id}`);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!rows.length || !rows.every((row) => scoreComplete(row.cva))) { setMessage("모든 샘플의 8개 항목을 평가해 주세요. 미평가 항목은 점수로 제출되지 않습니다."); return; }
    if (authenticated !== true) {
      setMessage("원격으로 점수를 제출하려면 로그인해야 해요. 아래에서 이 기기용 커핑으로 전환할 수 있습니다.");
      return;
    }
    const cleanWho = who.trim();
    if (!cleanWho) return;
    setSubmitting(true);
    setMessage("");
    const sb = createClient();
    const { data: auth, error: authError } = await sb.auth.getUser();
    if (authError || !auth.user) {
      setAuthenticated(false);
      setSubmitting(false);
      setMessage("로그인 상태를 확인하지 못했어요. 다시 로그인한 뒤 제출해 주세요.");
      return;
    }
    const { data, error } = await sb
      .from("cupping_entries")
      .insert({
        session_id: session.id,
        user_id: auth.user.id,
        who: cleanWho,
        rows,
      })
      .select("id, session_id, user_id, who, rows, created_at")
      .single();
    if (error || !data) {
      setMessage(error?.code === "23505"
        ? "이 이름으로는 이미 점수가 제출되었어요. 참가자 이름을 바꿔 다시 시도해 주세요."
        : "점수를 제출하지 못했어요. 연결 상태와 세션 공개 상태를 확인해 주세요.");
      setSubmitting(false);
      return;
    }
    setEntries((current) => [...current.filter((entry) => entry.id !== data.id), entryFromRow(data as RemoteEntryRow)]);
    setWho("");
    setRows(newRows(session.samples.length));
    setMessage("점수를 제출했어요. 아래 집계 결과에 바로 반영되었습니다.");
    setSubmitting(false);
  }

  return (
    <div className="px-[var(--pad)] pt-4 pb-8">
      <section className="rounded-[24px] border border-hair bg-g10 p-5" aria-labelledby="remote-session-name">
        <p className="m-0 text-[12px] font-semibold text-mute">공유 커핑 세션</p>
        <h2 id="remote-session-name" className="m-0 mt-2 text-[22px] font-bold tracking-[-.6px] text-ink">{session.name}</h2>
        <p className="mt-2 text-[13px] text-mute">{session.date ?? "날짜 미정"}{session.place ? ` · ${session.place}` : ""} · 샘플 {session.samples.join(" · ")}</p>
      </section>

      {authenticated === false && (
        <section className="mt-5 rounded-[22px] border border-hair bg-g10 p-4" aria-label="로컬 커핑 안내">
          <h2 className="m-0 text-[15px] font-semibold">로그인하면 함께 집계할 수 있어요</h2>
          <p className="mt-2 text-[13px] leading-[1.6] text-mute">로그인하지 않아도 아래 세션을 이 기기에 복사해 혼자 또는 같은 기기에서 진행할 수 있습니다.</p>
          <button type="button" onClick={startLocalFallback} className="pressable mt-3 rounded-full bg-g20 px-4 py-2.5 text-[13px] font-semibold text-body">이 기기에서 로컬로 진행</button>
        </section>
      )}

      <form onSubmit={submit} className="mt-7" aria-describedby="remote-entry-count">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="m-0 text-[17px] font-semibold tracking-[-.35px]">점수 제출</h2>
          <span id="remote-entry-count" className="text-[12px] text-mute" aria-live="polite">{entryCountLabel}</span>
        </div>
        <label className="mt-4 block text-[13px] font-semibold text-body">
          참가자 이름
          <input disabled={authenticated !== true} className="mt-2 min-h-[52px] w-full rounded-[16px] border border-hair bg-g10 px-4 py-3 text-[15px] text-ink outline-none placeholder:text-faint focus:border-accent disabled:cursor-not-allowed disabled:opacity-60" value={who} onChange={(event) => { setWho(event.target.value); setMessage(""); }} placeholder={authenticated === null ? "로그인 상태 확인 중…" : "예: 민지"} maxLength={20} required />
        </label>

        <p className="mt-3 text-[12px] text-mute" role="status">{draftStatus}</p>
        <CuppingScoreEditor samples={session.samples} rows={rows} onScore={setScore} onNotes={setNotes} disabled={authenticated !== true} />
        {message && <p className="mt-4 rounded-in bg-accent-soft px-3.5 py-3 text-[13px] text-body" role="status" aria-live="polite">{message}</p>}
        <button type="submit" disabled={authenticated !== true || submitting} className="pressable mt-6 min-h-[54px] w-full rounded-full bg-accent px-5 text-[14px] font-bold text-on-accent active:bg-accent-press disabled:cursor-not-allowed disabled:opacity-60">{submitting ? "점수 제출 중…" : "점수 제출하고 결과 보기"}</button>
      </form>

      <section className="mt-8" aria-label="집계 결과">
        <CuppingResults key={entries.map((entry) => entry.id).join(",")} session={session} initialEntries={entries} />
      </section>
    </div>
  );
}
