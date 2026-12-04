"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { cupStats, cvaScore, SD_SPLIT } from "@/lib/cva";
import { CVA_SECTIONS } from "@/lib/types";
import type { CuppingEntry, CuppingSession, CvaKey } from "@/lib/types";
import { Radar } from "./Radar";

/** Keep this browser component independent from the server-only session query module. */
function entryFromRealtimeRow(row: Record<string, unknown>): CuppingEntry {
  return {
    id: String(row.id),
    sessionId: String(row.session_id),
    userId: (row.user_id as string) ?? null,
    who: String(row.who),
    rows: (row.rows as CuppingEntry["rows"]) ?? [],
    createdAt: String(row.created_at),
  };
}

/**
 * 집계 화면. 프로토타입에서는 참가자가 코드를 복사해 보내고 주최자가 붙여넣어야 했다.
 * 여기서는 참가자가 제출하는 순간 realtime으로 이 화면이 갱신된다 —
 * 백엔드를 둔 이유가 정확히 이것이다.
 */
export function CuppingResults({
  session,
  initialEntries,
  localOnly = false,
}: {
  session: CuppingSession;
  initialEntries: CuppingEntry[];
  /** Browser-only sessions are updated by their parent, not Supabase Realtime. */
  localOnly?: boolean;
}) {
  const [remoteEntries, setRemoteEntries] = useState(initialEntries);
  const [live, setLive] = useState(false);
  const entries = localOnly ? initialEntries : remoteEntries;

  useEffect(() => {
    if (localOnly) return;
    if (!isSupabaseConfigured()) return;
    const sb = createClient();
    const ch = sb
      .channel(`cupping:${session.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "cupping_entries",
          filter: `session_id=eq.${session.id}`,
        },
        (payload) => {
          setRemoteEntries((prev) => {
            if (payload.eventType === "DELETE") {
              return prev.filter((e) => e.id !== (payload.old as { id: string }).id);
            }
            const row = entryFromRealtimeRow(payload.new as Record<string, unknown>);
            const i = prev.findIndex((e) => e.id === row.id);
            if (i === -1) return [...prev, row];
            const next = [...prev];
            next[i] = row;
            return next;
          });
        },
      )
      .subscribe((status) => setLive(status === "SUBSCRIBED"));
    return () => {
      sb.removeChannel(ch);
    };
  }, [localOnly, session.id]);

  const stats = cupStats(session.samples, entries);
  const ranked = stats.filter((s) => s.n > 0).sort((a, b) => (b.mean ?? 0) - (a.mean ?? 0));

  if (!entries.length) {
    return (
      <p className="px-8 py-14 text-center text-[13.5px] leading-[1.7] text-mute">
        아직 모인 점수가 없어요.
        <br />
        {localOnly
          ? "같은 기기에서 참가자가 차례로 점수를 제출하면 여기에 쌓입니다."
          : "참가자가 제출하는 대로 여기에 쌓입니다."}
      </p>
    );
  }

  return (
    <>
      <div className="flex items-baseline justify-between gap-2.5 pt-8 pb-4">
        <h2 className="m-0 text-[17px] font-medium tracking-[-.4px] text-ink">
          집계 결과
        </h2>
        <span className="text-[12px] text-mute" role="status" aria-live="polite">
          {localOnly ? "이 기기에 저장됨" : live ? "실시간 연결됨" : "연결 중…"} · {entries.length}명
        </span>
      </div>

      <ol className="mb-[18px] list-none rounded-[22px] border border-hair bg-g10 px-4 py-1.5">
        {ranked.map((x, i) => (
          <li
            key={x.label}
            className="flex items-center gap-3 border-b border-hair2 py-[11px] last:border-b-0"
          >
            <span className="w-[18px] shrink-0 text-[15px] text-mute">{i + 1}</span>
            <span className="min-w-0 flex-1 text-[13.5px] font-semibold">{x.label}</span>
            <span className="tnum text-[15px] text-accent">{x.mean!.toFixed(2)}</span>
          </li>
        ))}
      </ol>

      {stats.map(
        (x) =>
          x.n > 0 && (
            <div key={x.label} className="mb-3.5 rounded-[22px] border border-hair bg-g10 p-[18px]">
              <div className="mb-3 flex items-baseline justify-between gap-2.5">
                <h4 className="m-0 text-[15px] font-medium">{x.label}</h4>
                <b className="tnum text-[20px] font-medium text-accent">
                  {x.mean!.toFixed(2)}
                </b>
              </div>
              <div className="tnum text-[12px] text-mute">
                n={x.n} · 최저 {x.min} · 최고 {x.max} · 표준편차 {x.sd.toFixed(2)}
                {x.sd >= SD_SPLIT && (
                  <span className="ml-1.5 rounded-full bg-accent-soft px-2 py-0.5 font-semibold text-accent">
                    의견 갈림
                  </span>
                )}
              </div>
              <div className="flex justify-center py-1">
                <Radar
                  axes={CVA_SECTIONS.map(([k, l]) => ({
                    label: l,
                    v: x.secAvg[k as CvaKey] ?? 0,
                    max: 9,
                  }))}
                  size={210}
                  labels
                />
              </div>
              {x.notes.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {x.notes.map(([w, c]) => (
                    <span
                      key={w}
                      className="inline-flex items-center gap-1.5 rounded-full bg-g10 px-[11px] py-[5px] text-[12px] text-body"
                    >
                      {w}
                      {c > 1 && <b className="tnum text-[11px] text-accent">{c}</b>}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ),
      )}

      <details className="mt-2">
        <summary className="cursor-pointer py-2 text-[13px] text-mute">참가자별 점수 보기</summary>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full border-collapse text-[13px]">
            <thead>
              <tr className="text-left text-mute">
                <th className="py-2 pr-3 font-medium">참가자</th>
                {session.samples.map((s) => (
                  <th key={s} className="py-2 pr-3 font-medium">
                    {s}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-t border-hair2">
                  <td className="py-2 pr-3">{e.who}</td>
                  {session.samples.map((s, i) => (
                    <td key={s} className="tnum py-2 pr-3">
                      {e.rows[i] ? (cvaScore(e.rows[i].cva) ?? "—") : "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}
