"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// 정적 내보내기(GitHub Pages)에서 __next_error__ 빈 HTML을 피하고 안전하게 이동하도록 클라이언트 리다이렉트와 수동 링크를 제공합니다.
export default function LegacyDashboardRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/work/dashboard");
  }, [router]);

  return (
    <main
      className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center text-sm"
      style={{ color: "var(--colors-gray11)" }}
    >
      <p>매거진 AI 분석 대시보드 페이지로 이동 중입니다…</p>
      <Link
        href="/work/dashboard"
        className="underline underline-offset-4"
        style={{ color: "var(--colors-gray12)" }}
      >
        바로 이동하기 →
      </Link>
    </main>
  );
}
