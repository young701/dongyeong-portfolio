import type { Metadata, Viewport } from "next";
import { Dock } from "@/components/Dock";
import "./globals.css";

/* 본문 한글은 Pretendard를 jsDelivr **동적 서브셋**으로 받는다.
   전체 가변 폰트는 2MB지만 동적 서브셋은 실제 쓰는 글자 조각만 내려온다.
   next/font/google에 없어서 CDN 링크를 쓴다. */
const PRETENDARD_CDN =
  "https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.css";

export const metadata: Metadata = {
  title: "Brewit — 핸드드립 레시피 아카이브",
  description:
    "핸드드립 커피 레시피를 기록하고 공유하세요. SCA CVA 커핑, 퍼블릭 커핑 자동 집계, 그라인더 분쇄도 환산까지.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "Brewit — 핸드드립 레시피 아카이브",
    description: "레시피 기록부터 퍼블릭 커핑 집계까지.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ko"
      className=""
      style={
        {
          "--font-pretendard": '"Pretendard Variable", Pretendard',
        } as React.CSSProperties
      }
    >
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href={PRETENDARD_CDN} />
      </head>
      <body className="font-sans"><div style={{padding:"12px 20px",background:"#FFF2F2",fontSize:13}}>Security · API 키·외부 AI·로그인 연결 코드를 제외했습니다. 레시피·커핑·원두 기록은 기기에 저장됩니다.</div>
        <div id="app-shell">
          <div
            className="app-surface relative mx-auto min-h-dvh max-w-[var(--maxw)] sm:border-x sm:border-hair"
            style={{ paddingBottom: "calc(var(--dockh) + var(--safeb))" }}
          >
            <a className="skip-link" href="#main-content">
              본문으로 건너뛰기
            </a>
            <main id="main-content" tabIndex={-1}>
              {children}
            </main>
          </div>
          <Dock />
        </div>
      </body>
    </html>
  );
}
