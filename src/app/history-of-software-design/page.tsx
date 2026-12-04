"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function HistoryRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/work");
  }, [router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-6 text-sm">
      <p>Work 페이지로 이동 중입니다…</p>
      <Link href="/work" className="underline underline-offset-4">
        Work로 바로 이동 →
      </Link>
    </main>
  );
}
