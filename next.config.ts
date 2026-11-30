import type { NextConfig } from "next";

// GITHUB_PAGES=true 빌드 시 정적 내보내기(out/) + /dongyeong-portfolio 경로로 GitHub Pages에 배포합니다.
const isGithubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGithubPages ? "/dongyeong-portfolio" : "";

const nextConfig: NextConfig = {
  output: isGithubPages ? "export" : undefined,
  basePath,
  assetPrefix: basePath,
  trailingSlash: isGithubPages,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

export default nextConfig;
