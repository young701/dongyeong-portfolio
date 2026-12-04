"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GRINDERS, convertRange } from "@/lib/grinders";
import { getProfile, BREWIT_STORAGE_EVENT } from "@/lib/browser-storage";
import type { GrindKind } from "@/lib/types";

const KIND: Record<GrindKind, string> = {
  stated: "원문에 표기된 입자 크기",
  converted: "원문의 그라인더 클릭에서 환산",
  estimated: "원문의 표현에서 추정",
};

/**
 * 내 그라인더를 골라 뒀으면 그것만 크게, 나머지는 접어 둔다.
 * 고르지 않았으면 지금까지처럼 목록을 그대로 보여준다.
 *
 * 서버에서는 localStorage를 읽을 수 없으므로 첫 렌더는 항상 전체 목록이고,
 * 하이드레이션 후에 내 설정으로 바뀐다.
 */
export function MyGrindSetting({ grindUm, kind }: { grindUm: number; kind: GrindKind | null }) {
  const [grinderId, setGrinderId] = useState("");

  useEffect(() => {
    const load = () => setGrinderId(getProfile().grinderId ?? "");
    load();
    // 프로필 화면에서 그라인더를 바꾸면 이 화면도 따라온다
    window.addEventListener(BREWIT_STORAGE_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(BREWIT_STORAGE_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const mine = GRINDERS.find((g) => g.id === grinderId) ?? null;
  const rest = mine ? GRINDERS.filter((g) => g.id !== mine.id) : GRINDERS.slice(0, 6);

  const row = (g: (typeof GRINDERS)[number]) => {
    const c = convertRange(grindUm, g);
    return (
      <div key={g.id} className="flex items-center justify-between py-2 text-[13px] text-body">
        <span>{g.name}</span>
        <b className={`tnum font-bold ${c.ok ? "text-ink" : "text-mute"}`}>
          {c.text}
          {c.ok && <span className="ml-1 font-normal text-mute">{g.unit}</span>}
        </b>
      </div>
    );
  };

  return (
    <section className="mt-5 mb-7 border-b border-hair py-5">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 className="m-0 text-[14px] font-semibold tracking-[-.2px]">
          {mine ? "내 그라인더 시작점" : "그라인더별 시작점"}
        </h2>
        <Link href="/profile" className="shrink-0 text-[12px] font-semibold text-accent">
          {mine ? "장비 바꾸기" : "내 장비 설정"}
        </Link>
      </div>

      {mine && (
        <div className="mb-4 rounded-[16px] bg-accent-soft px-4 py-3.5">
          <p className="m-0 text-[12.5px] text-mute">{mine.name}</p>
          {(() => {
            const c = convertRange(grindUm, mine);
            return c.ok ? (
              <p className="tnum m-0 mt-1 text-[24px] font-bold tracking-[-.5px] text-accent">
                {c.text}
                <span className="ml-1.5 text-[13px] font-semibold text-mute">{mine.unit}</span>
              </p>
            ) : (
              <p className="m-0 mt-1 text-[14px] font-semibold text-mute">
                이 그라인더의 조절 범위를 벗어나요
              </p>
            );
          })()}
        </div>
      )}

      {mine ? (
        <details>
          <summary className="cursor-pointer py-1 text-[12.5px] text-mute">다른 그라인더 보기</summary>
          <div className="mt-1 divide-y divide-hair2">{rest.map(row)}</div>
        </details>
      ) : (
        <div className="divide-y divide-hair2">{rest.map(row)}</div>
      )}

      <p className="mt-3 border-t border-hair2 pt-3 text-[11.5px] leading-[1.6] text-mute">
        기준 <b className="font-semibold text-body">약 {grindUm}µm</b>
        {kind && ` · ${KIND[kind]}`}
        <br />
        {/* 단일 숫자는 실제보다 정확해 보인다. 범위와 함께 근거를 계속 밝힌다. */}
        근사치입니다 — 출발점으로만 쓰고 맛을 보며 조정하세요.
        {kind === "stated" && " 원문에 그라인더 설정이 있으면 원문 값을 우선하세요."}
      </p>
    </section>
  );
}
