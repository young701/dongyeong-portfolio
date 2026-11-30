"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Mail } from "lucide-react";
import { PROFILE } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

// Contact 단독 페이지: Rauno Contact 시트의 깔끔한 원클릭 복사 + 주요 링크를 그대로 제공합니다.
export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
    } catch {
      // ignore
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-32" style={{ backgroundColor: "var(--sheet-bg)" }}>
      <Minimap />

      <div className="w-full max-w-[640px] text-center">
        <div className="text-xs uppercase tracking-wider" style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}>
          CONTACT · {PROFILE.name}
        </div>
        <h1 className="mt-4 text-3xl font-medium tracking-tight sm:text-5xl" style={{ color: "var(--colors-gray12)" }}>
          {PROFILE.email}
        </h1>
        <p className="mt-4 text-sm leading-relaxed" style={{ color: "var(--colors-gray11)" }}>
          광고홍보에서 배운 시장·타깃 이해를 AI 도구 제작과 학습 지원에 연결하고자 합니다.
          <br />
          프로젝트와 활동에 관해 언제든 편하게 연락 주세요.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={copyEmail}
            className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-85"
            style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? "이메일 복사 완료" : "이메일 주소 복사"}</span>
          </button>

          <a
            href={`mailto:${PROFILE.email}`}
            className="inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-75"
            style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
          >
            <Mail className="h-4 w-4" />
            <span>이메일 앱 열기</span>
          </a>
        </div>

        <nav className="mt-14 flex flex-wrap items-center justify-center gap-6 text-sm" style={{ color: "var(--colors-gray11)" }}>
          <Link href="/about" className="hover:underline underline-offset-4">About</Link>
          <Link href="/work" className="hover:underline underline-offset-4">Work</Link>
          <Link href="/resume" className="hover:underline underline-offset-4">Resume (이력서)</Link>
          <a href={PROFILE.slotAppUrl} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
            Live App ↗
          </a>
        </nav>
      </div>
    </div>
  );
}
