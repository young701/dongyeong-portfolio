"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import svgs from "@/data/svgs.json";
import { assetPath, PROFILE, SLOT_DEMO_TOPICS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

// history-of-software-design의 에디토리얼 + 인터랙티브 전시 구조를 유지하고, 동영님의 'Gemini 해커톤 슬롯머신' 체험 전시로 교체했습니다.
export default function SlotMachineShowcasePage() {
  const [idx, setIdx] = useState(0);
  const [spinning, setSpinning] = useState(false);

  const pullLever = () => {
    if (spinning) return;
    setSpinning(true);
    let ticks = 0;
    const timer = setInterval(() => {
      ticks += 1;
      setIdx((prev) => (prev + 1) % SLOT_DEMO_TOPICS.length);
      if (ticks >= 12) {
        clearInterval(timer);
        setIdx(Math.floor(Math.random() * SLOT_DEMO_TOPICS.length));
        setSpinning(false);
      }
    }, 65);
  };

  return (
    <div className="min-h-screen pb-32 pt-36" style={{ backgroundColor: "var(--sheet-bg)" }}>
      <Minimap />

      <main className="mx-auto max-w-[680px] px-6">
        <div
          className="mb-10 flex items-center justify-between text-xs"
          style={{ color: "var(--colors-gray11)" }}
        >
          <Link href="/" className="underline-offset-4 hover:underline">
            ← Index
          </Link>
          <span style={{ fontFamily: "var(--fonts-mono)" }}>HACKATHON SLOT MACHINE · 2026</span>
        </div>

        <div className="mb-10 flex items-center gap-5">
          <div
            className="h-16 w-16 [&>svg]:h-full [&>svg]:w-auto"
            dangerouslySetInnerHTML={{ __html: svgs.history }}
          />
          <img
            src={assetPath("/assets/dankook-logo.png")}
            alt="단국대학교 시그니처"
            className="h-9 w-auto opacity-80"
          />
        </div>

        <h1
          className="text-2xl font-medium leading-snug tracking-tight sm:text-4xl"
          style={{ color: "var(--colors-gray12)" }}
        >
          비전공자에게 가장 어려운 건 코딩이 아니라 “뭘 만들지 정하는 것”입니다.
        </h1>

        <div className="mt-8 space-y-5 text-[15px] leading-7" style={{ color: "var(--colors-gray11)" }}>
          <p>
            비전공자 2시간 해커톤 실습을 위해 직접 만든 주제 생성기 웹 앱입니다. 주제를 기계가
            뽑아주면 백지 공포가 사라지고, 2시간 안에 각자 다른 결과물을 만들어 공유할 수
            있습니다.
          </p>
          <p>
            한 번의 요청으로 Gemini API에서 주제 50개를 미리 받아 브라우저에 쌓아두고 꺼내 쓰기
            때문에 기다림이 없으며, API 키는 서버에만 두어 쓰는 사람이 신경 쓸 게 없습니다.
          </p>
        </div>

        {/* 인터랙티브 미니 슬롯머신 체험 위젯 */}
        <section
          className="mt-14 border-t pt-12"
          style={{ borderColor: "var(--colors-gray6)" }}
        >
          <div
            className="text-xs uppercase tracking-wider"
            style={{ color: "var(--colors-gray11)", fontFamily: "var(--fonts-mono)" }}
          >
            Interactive Demo · 2시간 해커톤 주제 뽑기
          </div>

          <div
            className="mt-6 flex flex-col items-center rounded-2xl border p-8 text-center"
            style={{
              borderColor: "var(--colors-gray6)",
              backgroundColor: "var(--colors-gray2)",
            }}
          >
            <img
              src={assetPath("/assets/danwoong.png")}
              alt="단웅이 캐릭터"
              className="mb-4 h-24 w-auto object-contain"
            />
            <div
              className="flex min-h-[84px] w-full items-center justify-center rounded-xl border px-5 py-4 text-base font-medium sm:text-lg"
              style={{
                borderColor: "var(--colors-gray6)",
                backgroundColor: "var(--sheet-bg)",
                color: "var(--colors-gray12)",
              }}
            >
              {SLOT_DEMO_TOPICS[idx]}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={pullLever}
                disabled={spinning}
                className="rounded-full px-6 py-2.5 text-sm font-medium text-white transition-transform active:scale-95 disabled:opacity-60"
                style={{ backgroundColor: "var(--blue)" }}
              >
                {spinning ? "주제 뽑는 중..." : "레버 당겨 주제 뽑기"}
              </button>

              <a
                href={PROFILE.slotAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-75"
                style={{
                  borderColor: "var(--colors-gray6)",
                  color: "var(--colors-gray12)",
                }}
              >
                <span>실제 배포 앱 열기</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
