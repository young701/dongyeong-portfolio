// 임동영님의 검증된 프로젝트 상세·Brewit 앱 정보·Blender MCP 및 멀티 툴 역량을 단일 데이터로 관리합니다.

// GitHub Pages(/dongyeong-portfolio)와 로컬(/) 모두에서 정적 이미지 경로가 깨지지 않도록 접두사를 붙입니다.
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export function assetPath(path: string): string {
  return `${BASE_PATH}${path}`;
}

export interface DongyeongProject {
  slug: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  details: string[];
  tags: string[];
  href?: string;
  external?: boolean;
  linkLabel?: string;
  image?: string;
  note?: string;
}

export interface DongyeongCraftItem {
  slug: string;
  title: string;
  date: string;
  theme: "light" | "dark";
  position: "top" | "bottom";
  aspect: number;
  image?: string;
  badge?: string;
  summary: string;
  details: string[];
  tags: string[];
  href?: string;
  external?: boolean;
}

export interface DongyeongNote {
  id: string;
  label: string;
  title: string;
  blocks: Array<{ type: "h2" | "p" | "blockquote" | "img"; text?: string; src?: string }>;
}

export const PROFILE = {
  name: "임동영",
  birthDate: "2003.05.22",
  email: "0.creative33@gmail.com",
  phone: "010-5598-4147",
  address: "서울특별시 은평구 신사동 341-25",
  school: "단국대학교 광고홍보전공",
  graduation: "2028.02 졸업 예정",
  gpa: "전체 학점 4.2 / 4.5 · 전공 평균 4.4 / 4.5",
  context: "모두의연구소 AI 보조강사 지원",
  slotAppUrl: "https://slot-machine-smoky-three.vercel.app",
};

export const CAPABILITY_GROUPS = [
  {
    title: "3D & Spatial",
    items: ["Blender MCP", "3D 모델링 워크플로우", "Three.js", "WebGL"],
    desc: "Blender MCP를 연결해 AI 에이전트로 3D 모델링·씬 구성·재질·카메라를 제어하고, Three.js로 웹 3D 인터랙션까지 구현합니다.",
  },
  {
    title: "AI Agents & MCP",
    items: ["MCP (Blender · Figma · Notion)", "Codex", "Claude Code", "Antigravity", "Gemini · ChatGPT · NotebookLM"],
    desc: "단순 프롬프트 입력을 넘어 다양한 외부 툴을 MCP와 코딩 에이전트로 연결해 실행 가능한 작업 흐름으로 엮습니다.",
  },
  {
    title: "Build & Data",
    items: ["Next.js", "TypeScript", "Python", "FastAPI", "SQLite", "Google Colab"],
    desc: "기획 아이디어를 실제 작동하는 웹·앱·데이터 분석 파이프라인으로 빠르게 시제품화하고 검증합니다.",
  },
  {
    title: "Design & Visual",
    items: ["Figma", "Photoshop", "Illustrator", "SVG / Grid System"],
    desc: "광고홍보 전공의 시각·기획 감각을 바탕으로 타이포그래피, 그리드, 브랜드 톤을 도구와 결과물에 일관되게 반영합니다.",
  },
];

export const PROJECTS: DongyeongProject[] = [
  {
    slug: "magazine-ai-dashboard",
    title: "매거진 AI 분석 대시보드",
    category: "개인 기획·제작",
    year: "2026",
    summary:
      "참고 매거진의 게시물 수집·지표 비교·AI 분석·저장 자료 조회를 한곳에 연결한 개인 기획·제작 AX 도구입니다.",
    details: [
      "accounts / ai_saved 저장소를 분리해 기존 자료 조회와 새 수집(Apify)을 구분하고, 외부 요청 오류(HTTPException) 시 기존 저장 자료를 반환하도록 설계했습니다.",
      "AI 분석(Gemini)은 자료 조회와 별도로 요청·저장하며, 브랜드 주제와 문체 지침(gemini.py)을 전달해 참고 계정의 제목 구조를 브랜드 말투로 제안합니다.",
      "비공개 좋아요는 확인할 수 없는 값이므로 0으로 채우지 않고 참여율 계산에서 제외했으며, 평균과 중앙값을 함께 표시해 이상치 왜곡을 막았습니다.",
    ],
    tags: ["Python", "FastAPI", "Apify", "Gemini", "SQLite"],
    href: "/work/dashboard",
    image: assetPath("/assets/dashboard.webp"),
    note: "화면 속 참고 계정의 수치는 지원자 개인의 콘텐츠 성과가 아니며, 조사 시간 단축이나 반응 개선은 측정 조건 확인 전까지 성과로 기재하지 않습니다.",
  },
  {
    slug: "3d-book-portfolio",
    title: "3D 서평 포트폴리오",
    category: "개인 기획·제작 · 3D",
    year: "2026",
    summary:
      "sebneil.com의 3D 원형 갤러리 원리를 역분석한 뒤, 달 출판사 실도서 30권과 한국 5대 문학 출판사 섹션·단행본 물리 인터랙션을 구현했습니다.",
    details: [
      "납작한 카드 대신 책 두께, 책등(Spine), 종이 결 단면, 앞·뒤 책날개, 휘날리는 5장의 곡면 속지로 구성된 3D 단행본 리그를 구현했습니다.",
      "원형 링에서 책을 집어 드래그·던지기·바닥 충돌 처리 후 '책 정리하기' 버튼으로 원위치 복귀하는 물리 인터랙션을 넣었습니다.",
      "6열 Index 아카이브 표, 연도·출판사 필터, 커서 추적 표지 미리보기, 하단 스크롤 다음 도서 전환(NextPageTrigger)을 구현했습니다.",
    ],
    tags: ["TypeScript", "Three.js", "Vite", "WebGL"],
    image: assetPath("/assets/book-desktop.jpg"),
  },
  {
    slug: "brewit",
    title: "Brewit · 커피 기록과 AI 정보 추출 앱",
    category: "개인 기획·제작 · App",
    year: "2026",
    summary:
      "커피 레시피와 원두 정보를 기록·관리하는 개인 제작 앱입니다. 영상 레시피 추출과 원두 패키지 사진 AI 정보 추출·확인 흐름을 구현했습니다.",
    details: [
      "초기 HTML 프로토타입에서 Next.js 기반 앱으로 확장하며 모바일 환경에서도 자연스럽게 기록할 수 있는 화면 흐름을 구성했습니다.",
      "영상에서 커피 추출 레시피를 정리하는 기능(이전판)과, 원두 패키지 사진을 찍어 AI로 원산지·노트·로스팅 정보를 추출한 뒤 사용자가 확인·저장하는 흐름(이후판)을 구현했습니다.",
    ],
    tags: ["App", "Next.js", "AI Vision", "기록 앱"],
  },
  {
    slug: "gemini-slot-machine",
    title: "Gemini 해커톤 주제 생성기",
    category: "개인 제작 · Live",
    year: "2026",
    summary:
      "2시간 실습·해커톤에서 '뭘 만들지 정하는 백지 공포'를 없애기 위해 만든 웹 앱입니다. Gemini API로 주제 50개를 미리 받아 지연 없이 추첨합니다.",
    details: [
      "API 키는 서버(/api/topic)에만 두어 참여자가 별도 설정 없이 브라우저에서 바로 레버를 당겨 주제를 뽑을 수 있습니다.",
      "비전공자가 2시간 안에 시도할 수 있는 범위와 입력·산출물이 드러나도록 생성 지침을 작성해 Vercel에 실제 배포했습니다.",
    ],
    tags: ["Next.js", "Gemini API", "Vercel"],
    href: "/work/slot-machine",
    image: assetPath("/assets/danwoong.png"),
  },
  {
    slug: "multicultural-sns-campaign",
    title: "다문화 SNS 캠페인 기획 파이프라인",
    category: "수업 과제 · Colab",
    year: "2026",
    summary:
      "영상 정보와 댓글을 수집해 소량 사전 테스트 → Pydantic/JSON 스키마 댓글 분류 → 시각화 → 캠페인 브리프 → 이미지 프롬프트까지 연결한 파이프라인입니다.",
    details: [
      "소량 데이터로 먼저 분류 기준을 시험한 뒤, Pydantic/JSON 구조화 출력으로 댓글을 분류하고 차트·캠페인 브리프·이미지 프롬프트로 이어지는 흐름을 구성했습니다.",
      "런타임이 해제되어도 중간 데이터를 다시 불러오는 재로드 코드와 최종 ZIP 패키징 출력을 함께 다뤘습니다.",
      "수업 과제용 기획 파이프라인으로, 수집 데이터부터 브리프·이미지 프롬프트까지 한 흐름으로 연결하는 구조를 설계했습니다.",
    ],
    tags: ["Google Colab", "Python", "Pydantic/JSON", "시각화"],
    href: "https://colab.research.google.com/drive/19G_GphvQ9MveH1V40eAJI9cK3XMjYCoL",
    external: true,
    linkLabel: "Colab 원문 보기",
  },
  {
    slug: "poster-grid-analyzer",
    title: "포스터 그리드 분석기",
    category: "개인 기획·제작",
    year: "2026",
    summary:
      "포스터 이미지의 배치 구조를 격자로 분해해 시각화하고, 판정 지침을 다듬어 SVG 내보내기 및 Figma 작업 수치로 연결한 디자인 분석 도구입니다.",
    details: [
      "레퍼런스 도구의 레이아웃 분해 방식을 재구현하고, 결과 격자를 SVG로 내보내 Figma에서 즉시 활용할 수 있도록 연결했습니다.",
    ],
    tags: ["HTML/JS", "SVG", "Figma 연계"],
  },
  {
    slug: "gemini-character-chat",
    title: "Gemini 캐릭터 대화 서비스",
    category: "개인 기획·제작",
    year: "2026",
    summary:
      "캐릭터·문체·사용자 설정을 프롬프트 지침으로 구조화하고, 스트리밍 출력·대화 저장·특정 시점 되감기·재생성 기능을 연결했습니다.",
    details: [
      "대화 맥락이 길어져도 캐릭터와 문체가 흔들리지 않도록 시스템 지침을 분리하고, 답변 되감기 및 재생성 인터랙션을 구현했습니다.",
    ],
    tags: ["Gemini API", "스트리밍", "프롬프트 설계"],
  },
  {
    slug: "youtube-culture-analysis",
    title: "YouTube 댓글·문화 인식 분석",
    category: "수업 실습 · Colab",
    year: "2026",
    summary:
      "대량 댓글 수집·정제, 표본 테스트, 배치(묶음) 처리와 중간 저장·재개(Resume) 코드를 포함해 워드클라우드·해석 보고서까지 연결했습니다.",
    details: [
      "실습 중 API 호출이나 런타임이 끊겨도 저장 지점부터 이어서 실행할 수 있는 중간 저장·재개 구조를 다뤘습니다.",
    ],
    tags: ["Google Colab", "Python", "배치·재개 처리"],
    href: "https://colab.research.google.com/drive/1LlnnZPISlytjvpqXlf_66H_H546viQo-",
    external: true,
    linkLabel: "Colab 원문 보기",
  },
  {
    slug: "stadium-goods-planning",
    title: "구장 이미지 분석·굿즈·이벤트 기획",
    category: "수업 실습 · Colab",
    year: "2026",
    summary:
      "네이버 이미지 검색 메타데이터 수집·중복 제거·Gemini 시각 분류 교차표와 차트 결과를 팬 경험·굿즈·구장 이벤트 기획안으로 연결했습니다.",
    details: [
      "텍스트 후보 선별 후 이미지를 내려받아 시각 분류하고 교차표·차트로 정리하는 흐름을 구현했습니다.",
    ],
    tags: ["Google Colab", "Gemini Vision", "기획"],
    href: "https://colab.research.google.com/drive/1Rvb4_ebijxkn6YS74-GEfDmc4Eze1E71",
    external: true,
    linkLabel: "Colab 원문 보기",
  },
  {
    slug: "kbo-shorts-storyboard",
    title: "KBO 숏츠 지표·프레임 분석과 스토리보드",
    category: "수업 실습 · Colab",
    year: "2026",
    summary:
      "YouTube 반응 지표 계산과 yt-dlp·OpenCV 영상 프레임 추출, AI 해석을 스토리보드 초안으로 연결하는 코드를 다뤘습니다.",
    details: [
      "수치 지표(조회수·좋아요율·댓글률·참여율)와 시각 프레임을 함께 기획 입력으로 연결하는 구조를 시험했습니다.",
    ],
    tags: ["Google Colab", "yt-dlp", "OpenCV", "스토리보드"],
    href: "https://colab.research.google.com/drive/1DBFYwc5OszpQwcQvgcGONyxYZNnLA852",
    external: true,
    linkLabel: "Colab 원문 보기",
  },
  {
    slug: "baseball-uniform-rebranding",
    title: "야구 유니폼 리브랜딩",
    category: "가상 과제 · Colab",
    year: "2026",
    summary:
      "유니폼 이미지 시각 항목별 분석 결과를 가상 구단의 콘셉트 브리프와 영문 이미지 프롬프트로 연결한 가상 과제입니다.",
    details: [
      "실제 구단 의뢰가 아닌 가상 구단 콘셉트 과제로, 시각 분석 결과를 브리프와 영문 이미지 프롬프트로 변환하는 파이프라인을 구성했습니다.",
    ],
    tags: ["Google Colab", "콘셉트 브리프", "프롬프트"],
    href: "https://colab.research.google.com/drive/1OpBEQ8LJuGWyl_6YIkuzbsL9doR5vIdc",
    external: true,
    linkLabel: "Colab 원문 보기",
  },
  {
    slug: "drive-file-classifier",
    title: "AI 기반 Drive 파일 분류 자동화",
    category: "자동화 실험 · Colab",
    year: "2026",
    summary:
      "Google Drive 파일 목록을 배치(묶음) 단위로 나누어 Gemini JSON 분류 결과에 따라 폴더 생성·파일 이동·중복 파일명 번호 부여를 자동화하는 실험입니다.",
    details: [
      "대량 파일을 한 번에 처리하지 않고 배치 단위로 나누어 JSON 구조화 분류 후 폴더 생성·이동·중복 파일명 처리를 자동화하는 파이프라인을 설계했습니다.",
      "파일명 기반 자동 분류의 한계와 오류 복구 지점을 함께 점검한 자동화 실험입니다.",
    ],
    tags: ["Google Colab", "Drive API", "JSON 배치"],
    href: "https://colab.research.google.com/drive/1Da_PM7wKgR06ISwtB8sugvT2tSDfkfXw",
    external: true,
    linkLabel: "Colab 원문 보기",
  },
];

export const CRAFT_ITEMS: DongyeongCraftItem[] = [
  {
    slug: "magazine-dashboard",
    title: "매거진 AI 분석 대시보드",
    date: "2026 · AX Tool",
    theme: "light",
    position: "bottom",
    aspect: 1184 / 824,
    image: assetPath("/assets/dashboard.webp"),
    badge: "Featured",
    summary: "참고 매거진 게시물 수집·지표 비교·AI 분석·저장 자료 조회를 연결한 개인 제작 대시보드.",
    details: [
      "새 수집과 기존 저장 자료 조회를 분리해 불필요한 외부 호출을 줄였습니다.",
      "비공개 좋아요 제외 및 평균·중앙값 병기 기준을 화면과 계산식에 반영했습니다.",
    ],
    tags: ["Python", "FastAPI", "Apify", "Gemini"],
    href: "/work/dashboard",
  },
  {
    slug: "3d-book-gallery",
    title: "3D 서평 원형 갤러리",
    date: "2026 · Three.js",
    theme: "light",
    position: "bottom",
    aspect: 16 / 10,
    image: assetPath("/assets/book-desktop.jpg"),
    badge: "3D WebGL",
    summary: "달 출판사 실도서 30권을 3D 단행본(책등·책날개·휘날리는 속지)과 물리 던지기 인터랙션으로 구현.",
    details: [
      "sebneil.com의 Three.js 원형 갤러리 구조를 역분석해 독립 TypeScript + Vite 프로젝트로 재작성했습니다.",
      "한국 5대 문학 출판사 섹션별 컬러 배경 전환과 6열 아카이브 표, 커서 추적 표지를 구현했습니다.",
    ],
    tags: ["TypeScript", "Three.js", "WebGL"],
  },
  {
    slug: "blender-mcp-workflow",
    title: "Blender MCP · 3D 모델링 워크플로우",
    date: "2026 · 3D & MCP",
    theme: "dark",
    position: "bottom",
    aspect: 16 / 10,
    badge: "MCP · 3D",
    summary: "Blender MCP를 연결해 AI 에이전트와 블렌더 간 3D 모델링·씬 구성·재질·조명 제어 워크플로우를 다룹니다.",
    details: [
      "단순 텍스트 생성에 머무르지 않고 MCP(Model Context Protocol)로 Blender·Figma·Notion 등 다양한 전문 툴을 AI 에이전트에 직접 연결해 작업 범위를 3D와 디자인 영역까지 확장합니다.",
      "웹의 Three.js/WebGL 구현 경험과 Blender MCP 3D 모델링 역량을 연결해 인터랙티브 3D 프로토타이핑을 수행할 수 있습니다.",
    ],
    tags: ["Blender MCP", "3D Modeling", "AI Agent", "Multi-Tool"],
  },
  {
    slug: "brewit-app",
    title: "Brewit · 커피 기록 & AI 추출 앱",
    date: "2026 · App",
    theme: "light",
    position: "bottom",
    aspect: 16 / 10,
    badge: "App",
    summary: "영상 레시피 추출과 원두 패키지 사진 AI 정보 추출·확인 흐름을 담은 커피 기록 앱.",
    details: [
      "초기 HTML 시안에서 Next.js 기반 앱으로 발전시키며 원두 사진 정보 추출과 사용자 확인 저장 흐름을 구현했습니다.",
    ],
    tags: ["App", "Next.js", "AI Vision"],
  },
  {
    slug: "hackathon-slot-machine",
    title: "Gemini 해커톤 슬롯머신",
    date: "2026 · Live App",
    theme: "light",
    position: "top",
    aspect: 1.15,
    image: assetPath("/assets/danwoong.png"),
    badge: "Live",
    summary: "Gemini API로 50개 실습 주제를 미리 받아 지연 없이 뽑아주는 해커톤 주제 추첨 웹 앱.",
    details: [
      "서버 측 API 키 보호와 브라우저 50개 사전 캐싱, 단웅이·파란 레버 UI를 결합해 Vercel에 배포했습니다.",
    ],
    tags: ["Next.js", "Gemini API", "Vercel"],
    href: "/work/slot-machine",
  },
  {
    slug: "3d-book-loading",
    title: "스프링 커튼 로딩 시퀀스",
    date: "2026 · Motion",
    theme: "dark",
    position: "bottom",
    aspect: 16 / 10,
    image: assetPath("/assets/book-intro.jpg"),
    badge: "Prototype",
    summary: "4초 임계 감쇠 스프링 카운터와 3.1초 커튼 곡률(border-radius: 60px) 해제·3D 링 6회전 동기화.",
    details: [
      "로딩 커튼이 걷히는 순간 3D 원형 갤러리의 인트로 회전이 맞물리도록 타이밍을 정밀화했습니다.",
    ],
    tags: ["Motion", "Spring Physics", "CSS"],
  },
  {
    slug: "3d-book-mobile",
    title: "모바일 서평 아카이브",
    date: "2026 · Responsive",
    theme: "light",
    position: "bottom",
    aspect: 9 / 14,
    image: assetPath("/assets/book-mobile.jpg"),
    badge: "Responsive",
    summary: "터치 기기(pointer: coarse)에서 앞쪽 카드를 자동 추적하고 세로 스택 아카이브로 전환되는 모바일 레이아웃.",
    details: [
      "데스크톱 Raycaster 호버와 터치 기기 자동 선택 분기를 분리해 모바일 사용성을 확보했습니다.",
    ],
    tags: ["Responsive", "Touch UX", "Three.js"],
  },
  {
    slug: "hagojaebi-community",
    title: "하고재비 커뮤니티 MVP",
    date: "2026 · Community",
    theme: "dark",
    position: "bottom",
    aspect: 16 / 10,
    badge: "MVP",
    summary: "제목 없이 한 문장·사진·링크를 올리고 '이어서 적기'로 생각을 연결하는 커뮤니티 시제품.",
    details: [
      "브라우저 로컬 저장과 초안 복원, 이어쓰기 연결 구조를 단일 HTML 프로토타입으로 검증했습니다.",
    ],
    tags: ["HTML/CSS/JS", "Local Storage", "MVP"],
  },
  {
    slug: "arena-board-draft",
    title: "Are.na 스타일 자료 보드",
    date: "2026 · Prototype",
    theme: "light",
    position: "bottom",
    aspect: 16 / 10,
    badge: "Draft",
    summary: "Are.na의 채널과 블록 구조를 참고해 메모·링크·이미지 레퍼런스를 모으는 개인용 보드 초안.",
    details: [
      "채널 생성과 블록 추가·로컬 저장 기능을 가볍게 시험한 개인 아카이브 도구입니다.",
    ],
    tags: ["Archive UX", "HTML/JS"],
  },
  {
    slug: "poster-grid-tool",
    title: "포스터 그리드 분석기",
    date: "2026 · Design Tool",
    theme: "dark",
    position: "bottom",
    aspect: 16 / 10,
    badge: "Tool",
    summary: "포스터 레이아웃을 격자로 분해해 SVG 내보내기와 Figma 수치로 연결하는 분석 도구.",
    details: [
      "판정 지침과 결과 표시를 다듬어 디자인 레퍼런스 분석에 바로 쓸 수 있게 구성했습니다.",
    ],
    tags: ["SVG", "Grid Analysis", "Figma"],
  },
];

export const NOTES: DongyeongNote[] = [
  {
    id: "1",
    label: "MULTI-TOOL & 3D",
    title: "Blender MCP와 멀티 툴 연동 워크플로우",
    blocks: [
      {
        type: "p",
        text: "AI를 단순한 텍스트 챗봇으로만 쓰지 않고, MCP(Model Context Protocol)를 통해 Blender·Figma·Notion 같은 전문 제작 툴과 직접 연결해 작업 범위를 확장합니다.",
      },
      {
        type: "blockquote",
        text: "“기획 → 2D 디자인(Figma) → 3D 모델링(Blender MCP) → 웹 구현(Next.js / Three.js)까지 하나의 AI 워크플로우로 엮습니다.”",
      },
      {
        type: "p",
        text: "Blender MCP를 연결해 3D 모델링·재질·씬 구성을 제어할 수 있으며, 웹에서는 Three.js로 3D 단행본 물리 인터랙션을 직접 구현했습니다. Codex, Claude Code, Antigravity 등 여러 코딩 에이전트를 목적에 맞게 조합해 다룹니다.",
      },
    ],
  },
  {
    id: "2",
    label: "REVERSE ENGINEERING",
    title: "역분석 → 재구축(Reverse Engineering → Rebuild) 학습법",
    blocks: [
      {
        type: "p",
        text: "좋은 레퍼런스를 눈으로만 참고하지 않고, 공개된 구조·수식·모션 물리를 코드 단위로 분해해 이해한 뒤 독립 프로젝트로 재구축합니다.",
      },
      {
        type: "h2",
        text: "실제 적용 사례",
      },
      {
        type: "p",
        text: "sebneil.com의 Three.js 원형 갤러리 원리를 분석해 30권 실도서 3D 서평 포트폴리오로 재구축했고, rauno.me의 네이티브 스크롤·스프링 줌아웃·텍스트 스크램블 물리를 직접 구현해 현재 포트폴리오에 적용했습니다.",
      },
    ],
  },
  {
    id: "3",
    label: "PEER SUPPORT",
    title: "동기·후배 작업 흐름 설명과 AI 지침서",
    blocks: [
      {
        type: "p",
        text: "시험과 과제를 준비하는 동기와 후배들이 토큰을 과도하게 쓰거나 판단까지 AI에 맡기는 병목을 보고, 작업 순서를 설명하고 AI에게 제공할 지침서를 작성해 나누었습니다.",
      },
      {
        type: "p",
        text: "개별 답변을 대신 만들어 주는 데서 그치지 않고, '무엇을 먼저 입력하고 어떤 기준으로 결과를 검토할지' 흐름 자체를 정리해 스스로 실행하도록 도왔습니다.",
      },
    ],
  },
  {
    id: "4",
    label: "LEARNING MATERIALS",
    title: "원문·설명·연습·해설을 분리한 개인 학습자료",
    blocks: [
      {
        type: "p",
        text: "수업 교안과 녹취를 바탕으로 AI용 학습자료 제작 지침을 만들었습니다. 가장 중요하게 둔 원칙은 '수업 원문'과 'AI가 덧붙인 설명'을 섞지 않고 분리하는 것이었습니다.",
      },
      {
        type: "p",
        text: "비교표·복습본·연습시험을 목적에 맞게 구성하고, 출처와 미확인 항목을 따로 남겨 근거 없는 답변을 걸러내는 습관을 만들었습니다. (개인 학습 프로젝트이며 공식 교재 개발 경력으로 소개하지 않습니다.)",
      },
    ],
  },
  {
    id: "5",
    label: "SUPPORT PLAN & PROFILE",
    title: "모두의연구소 AX 보조강사 4단계 적용 계획",
    blocks: [
      {
        type: "img",
        src: assetPath("/assets/profile.webp"),
      },
      {
        type: "h2",
        text: "01 · 목적·상황 듣기 → 02 · 작은 단계로 나누기",
      },
      {
        type: "p",
        text: "학습자가 만들려는 결과, 시도한 작업, 예상과 달랐던 부분을 먼저 듣고, 입력 자료와 실행 단계, 확인할 출력을 구체적으로 쪼개어 정리하겠습니다.",
      },
      {
        type: "h2",
        text: "03 · 함께 확인하기 → 04 · 다음 행동 남기기",
      },
      {
        type: "p",
        text: "작업이 멈춘 지점을 살피고 원자료와 AI 결과를 직접 비교하도록 안내하며, 학습자가 다음 할 일을 자신의 말로 정리하도록 돕겠습니다.",
      },
    ],
  },
];

export const SLOT_DEMO_TOPICS = [
  "동네 카페 영수증 사진을 올리면 한 달 커피 소비 패턴을 요약하는 웹",
  "강의 녹취 텍스트를 넣으면 핵심 용어 카드 10장을 뽑아주는 복습기",
  "인스타그램 캡션 초안을 브랜드 톤 3가지로 바꿔 비교하는 카피 툴",
  "오늘 냉장고 재료 3개를 고르면 15분 자취 레시피를 짜주는 생성기",
  "읽은 책 한 줄 서평을 모으면 출판사별 취향 지도를 그려주는 보드",
  "팀플 회의록을 붙여 넣으면 담당자별 할 일 표로 정리하는 도구",
  "포스터 이미지를 올리면 여백과 그리드 비율을 겹쳐 보여주는 분석기",
  "비전공자도 2시간 안에 만들 수 있는 나만의 미니 타이머·집중 앱",
];
