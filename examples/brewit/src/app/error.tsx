"use client";

import { useEffect } from "react";

/** 없으면 던져진 에러가 흰 화면이 된다. 전 라우트를 이 파일 하나가 덮는다. */
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="px-[var(--pad)] py-20 text-center">
      <h1 className="m-0 text-[20px] font-bold tracking-[-.5px]">화면을 불러오지 못했어요</h1>
      <p className="mt-2 text-[13px] leading-[1.7] text-mute">
        잠시 후 다시 시도해 주세요.
      </p>
      <button
        onClick={reset}
        className="rounded-btn mt-6 min-h-[50px] bg-accent px-6 text-[14px] font-bold text-on-accent"
      >
        다시 시도
      </button>
      {process.env.NODE_ENV === "development" && (
        <pre className="rounded-in mt-6 overflow-x-auto bg-g10 p-3 text-left text-[11px] text-mute">
          {error.message}
        </pre>
      )}
    </div>
  );
}
