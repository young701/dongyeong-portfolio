import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "임동영 — AX Portfolio",
  description:
    "AI 도구를 만들고 활용 과정을 설명하는 임동영의 모두의연구소 AX 보조강사 지원 웹 포트폴리오.",
};

const THEME_SCRIPT = `
(function() {
  try {
    var saved = localStorage.getItem('dongyeong-portfolio-theme');
    document.documentElement.setAttribute('data-theme', saved === 'dark' ? 'dark' : 'light');
  } catch (e) {}
})();
`;

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

const FONT_CSS = `
@font-face {
  font-family: "X";
  font-weight: 400;
  font-display: swap;
  src: url("${BASE_PATH}/dd.woff2") format("woff2");
}
@font-face {
  font-family: "X";
  font-weight: 500;
  font-display: swap;
  src: url("${BASE_PATH}/dd.woff2") format("woff2");
}
@font-face {
  font-family: "JetBrains Mono";
  font-weight: 400;
  font-display: swap;
  src: url("${BASE_PATH}/JetBrainsMono-Regular.woff2") format("woff2");
}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-theme="light" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          as="style"
          crossOrigin="anonymous"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <style dangerouslySetInnerHTML={{ __html: FONT_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
