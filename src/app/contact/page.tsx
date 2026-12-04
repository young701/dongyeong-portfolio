"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { PROFILE } from "@/data/dongyeong";
import { ContactSheet } from "@/components/MotionElements";
import { Minimap } from "@/components/Minimap";

// Contact 단독 페이지: 깔끔한 이메일 원클릭 복사 + GitHub · 라이브 앱 · 이력서 바로가기
export default function ContactPage() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // 클립보드 권한이 없을 때는 오표시하지 않습니다.
    }
  };

  return (
    <div className="dd-root flex min-h-screen flex-col justify-center pb-28">
      <Minimap />

      <div className="dd-container w-full">
        <div className="standalone-contact-sheet"><ContactSheet /></div>
        <div className="mx-auto mt-12 max-w-[680px]">
          <div className="t-eyebrow uppercase">CONTACT</div>
          <h1 className="t-h1 mt-2">Contact</h1>
          <p className="t-lead mt-4">
            프로젝트, AX 워크플로우, 학습 지원 활동에 관해 언제든 편하게 연락 주세요.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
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

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-75"
              style={{ borderColor: "var(--colors-gray6)", color: "var(--colors-gray12)" }}
            >
              <span>GitHub</span>
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div
            className="mt-12 space-y-6 border-t pt-8"
            style={{ borderColor: "var(--colors-gray6)" }}
          >
            <div>
              <div className="t-meta uppercase">PHONE</div>
              <a
                href={`tel:${PROFILE.phone}`}
                className="t-h3 mt-1 inline-block hover:underline"
              >
                {PROFILE.phone}
              </a>
            </div>
            <div>
              <div className="t-meta uppercase">PORTFOLIO &amp; RESUME</div>
              <div className="mt-1.5 flex flex-wrap gap-5 text-base font-bold" style={{ color: "var(--colors-gray12)" }}>
                <Link href="/resume" className="hover:underline">
                  이력서 전문 ↗
                </Link>
                <Link href="/work" className="hover:underline">
                  Work 전체 보기 ↗
                </Link>
              </div>
            </div>
          </div>

          <span className="sr-only" aria-live="polite">
            {copied ? "이메일 주소가 복사되었습니다." : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
