"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icon";
import { listLocalCuppingSessions, subscribeLocalCupping } from "@/lib/cupping-local";
import type { CuppingSession } from "@/lib/types";

export function CuppingSessionList({
  remoteMode,
  initialSessions,
}: {
  remoteMode: boolean;
  initialSessions: CuppingSession[];
}) {
  const [sessions, setSessions] = useState<CuppingSession[]>(initialSessions);

  useEffect(() => {
    const refresh = () => {
      const local = listLocalCuppingSessions();
      setSessions((current) => {
        const remote = remoteMode ? initialSessions : current.filter((session) => !session.id.startsWith("local-cupping-"));
        const byId = new Map([...remote, ...local].map((session) => [session.id, session]));
        return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      });
    };
    refresh();
    return subscribeLocalCupping(refresh);
  }, [initialSessions, remoteMode]);

  return (
    <div className="px-[var(--pad)] pt-5">
      <section className="flex items-center justify-between gap-5 rounded-[26px] border border-hair bg-g10 p-5" aria-label="새 커핑">
        <div className="min-w-0">
          <p className="m-0 text-[10px] font-extrabold tracking-[.13em] text-accent">CUPPING TABLE</p>
          <h2 className="mt-2 mb-0 text-[19px] font-bold tracking-[-.5px] text-ink">새 테이블 준비</h2>
          <p className="mt-1.5 text-[12px] leading-[1.5] text-mute">샘플을 놓고 점수를 바로 모아보세요.</p>
        </div>
        <Link
          href="/cupping/new"
          aria-label="새 커핑 열기"
          className="pressable grid h-14 w-14 shrink-0 place-items-center rounded-full bg-accent text-on-accent shadow-[0_12px_30px_rgba(0,0,0,.24)]"
        >
          <Icon name="plus" className="h-6 w-6 [stroke-width:2.3]" />
        </Link>
      </section>
      <p className="mt-3 px-1 text-[11.5px] leading-[1.55] text-mute">
        {remoteMode
          ? "로그인한 세션은 계정에 동기화되고, 비로그인 세션은 이 기기에만 남습니다."
          : "세션과 점수는 이 브라우저에만 저장됩니다."}
      </p>

      {sessions.length > 0 && (
        <section aria-labelledby="my-cupping-title">
          <div className="mt-8 mb-3 flex items-center justify-between">
          <h2 id="my-cupping-title" className="m-0 text-[15px] font-bold tracking-[-.3px]">
            내 커핑
          </h2>
            <span className="tnum text-[11px] text-mute">{sessions.length}개</span>
          </div>
          <div className="overflow-hidden rounded-[22px] border border-hair bg-g10 px-4">
            {sessions.map((session) => (
              <Link
                key={session.id}
                href={`/cupping/${session.id}`}
                className="pressable flex min-h-[76px] w-full items-center gap-3 border-b border-hair py-3.5 last:border-0"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-g20 text-accent">
                  <Icon name="cup" className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 mb-[4px] truncate text-[14px] font-semibold tracking-[-.2px]">{session.name}</h3>
                  <p className="m-0 truncate text-[11.5px] text-mute">
                    {session.date ?? "날짜 미정"}{session.place ? ` · ${session.place}` : ""} · 샘플 {session.samples.length}개
                  </p>
                </div>
                <Icon name="arrow" className="h-4 w-4 text-mute" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {!sessions.length && (
        <div className="flex flex-col items-center px-8 py-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full border border-hair bg-g10 text-mute">
            <Icon name="cup" className="h-7 w-7" />
          </span>
          <p className="mt-4 mb-0 text-[13px] leading-[1.65] text-mute">아직 커핑 기록이 없어요.<br />첫 테이블을 열어 샘플을 비교해 보세요.</p>
        </div>
      )}
    </div>
  );
}
