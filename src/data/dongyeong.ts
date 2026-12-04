// 임동영 AX 포트폴리오 단일 데이터 원천 (Single Source of Truth)
// GitHub 라이브 앱(matong-ledger, instant-frame)과 개인 AX 프로젝트·Colab 파이프라인을 통합 관리합니다.

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export function assetPath(path: string): string {
  return `${BASE_PATH}${path}`;
}

export type ProjectTier = "tier1" | "tier2" | "lab";
export type ProjectGroup = "live" | "build" | "colab";

export interface DongyeongProject {
  slug: string;
  title: string;
  tier: ProjectTier;
  group: ProjectGroup;
  category: string;
  year: string;
  summary: string;
  oneLiner: string;
  details: string[];
  tags: string[];
  href?: string;
  external?: boolean;
  linkLabel?: string;
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
  imageIsConcept?: boolean;
  coverImage?: string;
  galleryImages?: Array<{ src: string; caption: string }>;
  note?: string;
  flowSteps: [string, string, string];
  narrative: {
    problem: string;
    friction: string;
    decision: string;
    verification: string;
  };
  codeSnippet?: {
    filename: string;
    caption: string;
    code: string;
  };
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
  flowSteps?: [string, string, string];
}

export interface DongyeongNote {
  id: string;
  label: string;
  title: string;
  summary: string;
  blocks: Array<{ type: "h2" | "p" | "blockquote" | "img" | "code"; text?: string; src?: string; caption?: string }>;
}

export const PROFILE = {
  name: "임동영",
  birthDate: "2003.05.22",
  email: "0.creative33@gmail.com",
  phone: "010-5598-4147",
  address: "",
  school: "단국대학교 광고홍보전공",
  graduation: "2028.02 졸업 예정",
  gpa: "전체 학점 4.1 / 4.5",
  context: "모두의연구소 AX 보조강사 지원",
  githubUrl: "https://github.com/young701",
};

export const CAPABILITY_GROUPS = [
  {
    title: "AI Workflow & Structured Output",
    items: ["Gemini API", "Pydantic / JSON Schema", "Claude Code", "Codex", "NotebookLM"],
    desc: "단순 질의를 넘어 Pydantic/JSON 구조화 출력, 원자료·AI 분석 분리, 중단 재개(Resume) 파이프라인을 설계합니다.",
  },
  {
    title: "Build & Verification",
    items: ["Next.js", "TypeScript", "Python", "FastAPI", "SQLite", "Node Assert Fuzz Test"],
    desc: "일상과 기획의 마찰을 실제 작동하는 웹·PWA·대시보드로 만들고, 1만 회 퍼즈 테스트나 결측치·중앙값 기준처럼 근거로 검증합니다.",
  },
  {
    title: "3D & Multi-Tool MCP",
    items: ["Three.js", "WebGL", "MCP (Blender · Figma · Notion)", "SVG / Grid"],
    desc: "Three.js 3D 단행본 물리 인터랙션을 구현했고, MCP로 Blender·Figma·Notion 같은 전문 툴을 AI 에이전트와 엮는 워크플로우를 실험합니다.",
  },
  {
    title: "Planning & Design Tools",
    items: ["광고홍보 기획", "시장·타깃 분석", "Figma", "Photoshop", "Illustrator"],
    desc: "광고홍보 전공에서 익힌 시장·타깃 관점으로 문제를 정의하고, 비전공자도 이해하기 쉬운 화면과 작업 흐름으로 정리합니다.",
  },
];

export const AWARDS = [
  { title: "더:단백 IMC 콘텐츠 경쟁 PT 대상", meta: "빙그레 · 2023 · 팀 수상" },
  { title: "마보 경쟁 PT 우수상", meta: "마보 · 2023 · 팀 수상" },
  { title: "MEDI CHECK 경쟁 PT 장려상", meta: "한국건강관리협회 · 2023 · 팀 수상" },
];

export const PROJECTS: DongyeongProject[] = [
  // ===== 01~06: 대표 플래그십 프로젝트 (대시보드 · 3D 서평 · Blender 책 던지기 · Brewit · 포스터 그리드) =====
  {
    slug: "magazine-ai-dashboard",
    coverImage: assetPath("/assets/work-covers/magazine-ai-dashboard-v4-modulabs.png"),
    liveUrl: assetPath("/apps/dashboard/index.html"),
    title: "매거진 AI 분석 대시보드",
    tier: "tier1",
    group: "build",
    category: "개인 기획·제작 · AX Full-Stack",
    year: "2026",
    oneLiner: "참고 매거진 수집·지표 비교·Gemini 브랜드 톤 제안을 한 화면에 묶고, 장애 폴백과 중앙값 기준까지 설계한 AX 도구",
    summary:
      "참고 매거진의 게시물 수집·지표 비교·AI 분석·저장 자료 조회를 한곳에 연결한 개인 기획·제작 AX 도구입니다.",
    details: [
      "SQLite 내 accounts(원자료)와 ai_saved(AI 분석 결과) 저장소를 분리해 기존 자료 즉시 조회와 Apify 새 수집을 구분하고, 외부 요청 오류(HTTPException) 시에도 기존 저장 자료가 화면에 유지되는 장애 폴백을 구현했습니다.",
      "비공개 좋아요를 0으로 채우면 참여율이 왜곡되므로 계산에서 제외했고, 소수 바이럴 게시물의 영향을 걸러내기 위해 평균(Mean)과 중앙값(Median)을 나란히 표시했습니다.",
      "Gemini 분석 요청 시 브랜드 주제와 문체 지침(gemini.py)을 함께 전달해 참고 계정의 제목·훅 구조를 우리 브랜드 말투로 변환하는 콘텐츠 기획 제안을 생성합니다.",
    ],
    tags: ["Python", "FastAPI", "Apify", "Gemini", "SQLite"],
    href: "/work/dashboard",
    image: assetPath("/assets/dashboard-hd.png"),
    galleryImages: [
      { src: assetPath("/assets/dashboard.webp"), caption: "게시물 지표 비교 · 평균/중앙값 분석 및 Gemini 브랜드 톤 제안 화면" },
    ],
    note: "화면 속 참고 계정의 수치는 지원자 개인의 콘텐츠 성과가 아니며, 공개 게시물 데이터를 바탕으로 수집·분석·비교 구조를 설계했습니다.",
    flowSteps: ["Apify 수집 · SQLite 분리 저장", "결측치 제외 · 평균/중앙값 비교", "Gemini 브랜드 톤 제안 생성"],
    narrative: {
      problem: "콘텐츠를 기획할 때마다 참고 매거진 계정의 게시물과 반응을 수작업으로 훑고 비교하는 반복 조사가 가장 큰 병목이었습니다.",
      friction: "매번 외부 수집(Apify)을 돌리면 대기 시간과 호출 비용이 커지고, 외부 오류가 나면 화면이 비어 버렸습니다. 또 비공개 좋아요를 0으로 넣거나 평균만 보면 계정의 실제 반응 수준이 크게 왜곡됐습니다.",
      decision: "계정 원자료(accounts)와 AI 분석 결과(ai_saved)를 SQLite에 분리 저장해 조회와 재수집을 나누고, 외부 요청 실패 시 기존 자료를 반환하는 폴백을 넣었습니다. 비공개 좋아요는 계산에서 제외하고 평균·중앙값을 병기했습니다.",
      verification: "참고 계정의 공개 게시물 데이터로 분리 저장·재조회·오류 폴백·중앙값 산출이 의도대로 작동하는지 화면과 DB 수준에서 교차 확인했습니다.",
    },
  },
  {
    slug: "3d-book-portfolio",
    coverImage: assetPath("/assets/work-covers/3d-book-portfolio-v4-modulabs.png"),
    liveUrl: "https://dongyoung-media-portfolio.elegantpoppy17.chatgpt.site/#work",
    title: "3D 서평 포트폴리오",
    tier: "tier1",
    group: "build",
    category: "개인 기획·제작 · Three.js 3D",
    year: "2026",
    oneLiner: "실도서 30권을 책등·책날개·곡면 속지 5장의 3D 단행본 리그와 물리 던지기 인터랙션으로 구현한 웹 갤러리",
    summary:
      "달 출판사 실도서 30권의 3D 원형 갤러리, 서평 아카이브, 독서 노트 리더를 화이트 에디토리얼 톤과 물리 인터랙션으로 구현해 바로 체험할 수 있도록 연결한 웹 포트폴리오입니다.",
    details: [
      "납작한 평면 카드 대신 책 두께, 책등(Spine), 종이 결 단면, 앞·뒤 책날개, 휘날리는 5장의 곡면 속지로 구성된 3D 단행본 리그를 구현했습니다.",
      "원형 링에서 책을 집어 드래그·던지기·바닥 충돌 처리 후 원위치 복귀하는 물리 인터랙션과 도서 인덱스·서평 리더를 하나의 정적 웹앱으로 통합했습니다.",
      "데스크톱 3D 원형 갤러리와 모바일 터치 기기(pointer: coarse) 자동 전면 추적·세로 아카이브 분기를 구현해 어떤 기기에서도 끊김 없이 탐색할 수 있습니다.",
    ],
    tags: ["TypeScript", "Three.js", "WebGL", "Physics"],
    image: assetPath("/assets/book-desktop.jpg"),
    galleryImages: [
      { src: assetPath("/assets/book-mobile.jpg"), caption: "모바일 터치 기기 전용 세로 스택 아카이브 분기 화면" },
    ],
    flowSteps: ["3D 단행본 리그 설계", "드래그·던지기·충돌 물리", "30권 서평 아카이브 · 모바일 분기"],
    narrative: {
      problem: "서평과 독서 기록을 평면 목록으로만 보여주면 책이라는 물성이 사라져 읽는 재미가 떨어졌습니다.",
      friction: "웹 브라우저에서 30권의 3D 책 메쉬와 텍스처를 동시에 돌리면서 데스크톱 마우스 호버(Raycaster)와 모바일 터치 기기를 모두 매끄럽게 처리하는 것이 까다로웠습니다.",
      decision: "책등·책날개·곡면 속지 5장으로 입체감을 살리되, 터치 기기(pointer: coarse)에서는 앞쪽 카드를 자동 추적하고 세로 스택 아카이브로 전환되도록 입력 분기를 나누었습니다.",
      verification: "데스크톱 3D 원형 갤러리, 로딩 커튼 시퀀스, 모바일 세로 아카이브 화면을 실제 브라우저에서 캡처하고 정적 번들(/apps/book-portfolio/)로 직접 연결해 검증했습니다.",
    },
  },
  {
    slug: "blender-wonologue",
    coverImage: assetPath("/assets/work-covers/blender-wonologue-v4-modulabs.png"),
    title: "Blender · 원의독백 3D 모델 & 책 던지기",
    tier: "tier1",
    group: "build",
    category: "3D 모델링 · Blender · MCP · 물리 인터랙션",
    year: "2026",
    oneLiner: "실물 단행본 ‘원의독백’을 Antigravity + Blender로 3D 모델링하고, 웹에서 360° 회전과 물리 ‘책 던지기’까지 체험할 수 있게 연결한 작업",
    summary:
      "단행본 ‘원의독백’의 표지 비율·책등 곡률·속지 질감을 Blender에서 직접 구축하고, GLB 웹 뷰어에 중력·바닥 반발·회전 감쇠가 적용된 ‘책 던지기 모드’까지 결합한 3D 인터랙티브 작업입니다.",
    details: [
      "앞표지·책등·뒷표지 UV를 분리 매핑해 실제 출판물 비율이 왜곡되지 않도록 모델링하고, 지지판 등 불필요한 보조 오브젝트를 제거한 경량 GLB(304KB)로 최적화했습니다.",
      "Antigravity 환경에서 Blender MCP 및 Three.js를 연계해 360° 정밀 회전 보기뿐 아니라, 포인터 플릭 속도와 중력·바닥 충돌 반발을 계산하는 ‘책 던지기 모드’와 원위치 복귀 기능을 구현했습니다.",
      "Blender 작업창 원본(.blend)과 실제 웹 GLB 뷰어 렌더 결과를 교차 대조해 앞·등·뒷표지 UV 정렬과 그림자 표현을 검증했습니다.",
    ],
    tags: ["Blender", "3D Modeling", "GLB", "Three.js", "책 던지기 물리", "MCP"],
    liveUrl: assetPath("/apps/blender/index.html?model=wonologue&mode=throw"),
    image: assetPath("/assets/wonologue-blender-full-v1.png"),
    galleryImages: [
      { src: assetPath("/assets/blender-book-front.png"), caption: "단행본 정면 렌더 및 표지·속지 두께 디테일" },
      { src: assetPath("/assets/blender-live-workspace.png"), caption: "Blender MCP 연계 실시간 3D 작업 워크스페이스" },
    ],
    flowSteps: ["Blender 단행본 모델링 · UV 매핑", "경량 GLB 변환 · 그림자 설정", "360° 회전 & 책 던지기 물리 웹 뷰어"],
    narrative: {
      problem: "평면 이미지로는 단행본의 실제 두께감, 책등 비율, 종이 면과 표지 코팅의 대비, 그리고 손으로 집어 던졌을 때의 물성을 전달하기 어려웠습니다.",
      friction: "초기 모델은 지지판과 불필요한 라이트 구조가 함께 묶여 있어 웹 뷰어에서 회전하거나 던질 때 배경과 간섭이 생겼고 파일 용량도 컸습니다.",
      decision: "지지판을 제거한 단독 책 오브젝트로 구조를 정리해 경량 GLB로 내보내고, Three.js 뷰어에 360° 회전 모드와 중력·바닥 반발·회전 감쇠 기반 ‘책 던지기 모드’를 함께 탑재했습니다.",
      verification: "Blender 속성 패널과 실제 Three.js GLB 뷰어에서 앞·등·뒷표지 UV 정렬, 회전 왜곡 없음, 던지기·바닥 충돌·원위치 복귀 동작을 교차 확인했습니다.",
    },
  },
  {
    slug: "blender-open-book",
    coverImage: assetPath("/assets/work-covers/blender-open-book-v4-modulabs.png"),
    title: "Blender · Open Book 3D 모델",
    tier: "tier2",
    group: "build",
    category: "3D 모델링 · Blender · GLB",
    year: "2026",
    oneLiner: "펼쳐진 책의 곡면 페이지(Page Curl)와 제본 접힘선을 Blender로 구현하고 360° 회전·던지기 웹 3D 뷰어로 연결한 모델링 작업",
    summary:
      "책이 자연스럽게 펼쳐졌을 때 생기는 중앙 접힘선과 좌우 페이지의 곡률(Page Curl)을 Blender로 모델링해 경량 GLB 인터랙티브 뷰어로 연결한 작업입니다.",
    details: [
      "좌우 페이지가 중앙 제본선에서 자연스럽게 휘어지는 곡면 메시(Mesh)를 구성해 평면 사각형과 다른 실제 펼친 책의 입체감을 표현했습니다.",
      "중앙 제본부에 곡률을 집중하고 외곽 폴리곤 수를 최적화해 529KB 경량 open-book.glb로 내보내 웹 로딩 속도를 확보했습니다.",
      "웹 GLB 뷰어에서 ‘원의독백’ 모델과 원클릭 전환하며 360° 회전 및 책 던지기 물리를 바로 비교 체험할 수 있습니다.",
    ],
    tags: ["Blender", "Page Curl", "GLB", "Three.js"],
    liveUrl: assetPath("/apps/blender/index.html?model=open-book"),
    image: assetPath("/assets/open-book-blender-full-v1.png"),
    galleryImages: [
      { src: assetPath("/assets/blender-book-workspace.png"), caption: "Blender 뷰포트 내 단행본 메시·조명·재질 작업 화면" },
    ],
    flowSteps: ["펼친 책 곡면 메시 설계", "제본선 · 페이지 두께 보정", "GLB 내보내기 · 웹 3D 뷰어 검증"],
    narrative: {
      problem: "닫힌 책 모델만으로는 독서·에디토리얼 맥락의 펼쳐진 지면 감각을 보여주기 어려웠습니다.",
      friction: "단순 평면 두 장을 기울여 붙이면 중앙 제본부가 꺾여 보이고, 과도한 세분화는 웹 로딩을 느리게 만들었습니다.",
      decision: "중앙 제본선 주변에 곡률을 집중한 경량 곡면 메시로 펼쳐진 페이지를 모델링하고, 웹 뷰어용 GLB로 최적화했습니다.",
      verification: "Blender 작업 화면에서 메시 구조와 도구 패널을 확인하고, 웹 GLB 뷰어에서 각도별 음영과 실루엣이 자연스럽게 유지되는지 검증했습니다.",
    },
  },
  {
    slug: "brewit",
    coverImage: assetPath("/assets/work-covers/brewit-v4-modulabs.png"),
    liveUrl: assetPath("/apps/brewit/index.html"),
    repoUrl: "https://github.com/young701/dongyeong-portfolio/tree/main/examples/brewit",
    title: "Brewit · 커피 기록 & AI 원두 추출 앱",
    tier: "tier1",
    group: "build",
    category: "개인 기획·제작 · App · Human-in-the-Loop",
    year: "2026",
    oneLiner: "챔피언 핸드드립 레시피 49종·추출 타이머와, AI 원두 추출 초안을 사용자가 검수 후 저장하는 모바일 커피 기록 앱",
    summary:
      "World Brewers Cup 우승자 레시피 49종(V60·오리가미·칼리타·케맥스) 탐색·실시간 푸어오버 타이머와 AI 원두 추출 검수·저장 흐름을 결합한 개인 제작 커피 앱입니다.",
    details: [
      "V60·오리가미·칼리타·케맥스 등 드리퍼별 필터와 실시간 검색, 단계별 푸어오버 타이머를 갖춘 49종 챔피언 레시피 아카이브를 정적 웹앱으로 바로 열어볼 수 있게 구성했습니다.",
      "AI가 원두 패키지 사진에서 원산지·로스팅·테이스팅 노트를 추출하되 자동 저장하지 않고, 사용자가 한 번 검수·수정한 뒤 저장하는 Human-in-the-Loop(사람 검수 단계) 흐름을 설계했습니다.",
      "초기 HTML 프로토타입에서 Next.js 기반 앱으로 확장하고, 포트폴리오에서도 만료 링크 없이 즉시 체험할 수 있도록 정적 배포본(/apps/brewit/)을 함께 패키징했습니다.",
    ],
    tags: ["Next.js", "AI Vision", "Human-in-the-Loop", "Hand Drip", "Live App"],
    image: assetPath("/assets/brewit-screen.png"),
    flowSteps: ["49종 드리퍼 레시피 · 타이머", "AI 원두 패키지 초안 추출", "사용자 검수 · 수정 후 저장"],
    narrative: {
      problem: "새 원두를 살 때마다 원산지·가공 방식·테이스팅 노트를 손으로 일일이 옮겨 적는 과정이 번거롭고, 유튜브에 흩어진 우승 레시피를 추출 중에 보기도 불편했습니다.",
      friction: "AI 비전 추출 결과는 패키지 디자인이나 조명에 따라 오타나 누락이 생기기 때문에, 추출값을 그대로 DB에 넣으면 잘못된 기록이 쌓였습니다.",
      decision: "레시피 탐색과 실시간 타이머를 한 화면에 묶고, 원두 기록은 ‘AI 초안 추출 → 사용자 확인·수정 → 저장’의 1단계 검토 화면을 필수 관문으로 두었습니다.",
      verification: "실제 49종 시드 레시피(seed.json) 필터링·타이머 동작과 원두 검수·로컬 저장 흐름을 브라우저에서 직접 구동해 검증했습니다.",
    },
  },
  {
    slug: "poster-grid-analyzer",
    coverImage: assetPath("/assets/work-covers/poster-grid-analyzer-v4-modulabs.png"),
    liveUrl: assetPath("/apps/poster/index.html"),
    title: "포스터 그리드 분석기",
    tier: "tier2",
    group: "build",
    category: "개인 기획·제작 · Design Tool",
    year: "2026",
    oneLiner: "포스터 이미지의 배치 구조를 React + Gemini로 격자 분해하고 SVG·Figma 작업 수치로 연결하는 디자인 분석 도구",
    summary:
      "포스터 이미지의 여백과 레이아웃 구조를 격자로 분해해 시각화하고, SVG 내보내기 및 Figma 작업 수치로 연결한 디자인 분석 도구입니다.",
    details: [
      "포스터의 시각 위계, 컬럼 수, 여백(Margin), 거터(Gutter) 비율을 눈대중이 아닌 수치로 읽기 위해 React + Gemini 기반 분석·그리드 오버레이를 구현했습니다.",
      "분석된 레이아웃 격자를 SVG 가이드 파일로 바로 내보내 Figma 캔버스 위에 겹쳐 레퍼런스 스터디에 즉시 활용할 수 있게 연결했습니다.",
      "단순 텍스트 설명 대신 판정 지침과 시각 오버레이를 분리해 비전공자도 포스터의 비례 구조를 직관적으로 이해할 수 있도록 다듬었습니다.",
    ],
    tags: ["React", "Gemini", "SVG", "Figma 연계"],
    image: assetPath("/assets/poster-grid-screen.png"),
    galleryImages: [
      { src: assetPath("/assets/poster-grid-controls.png"), caption: "컬럼·행·마진·거터 수치 조정 및 Figma 출력 규격(1080×1350px) 계산 화면" },
    ],
    flowSteps: ["포스터 이미지 업로드", "Gemini 레이아웃 격자 분해", "SVG 내보내기 · Figma 활용"],
    narrative: {
      problem: "좋은 포스터 레퍼런스를 분석할 때 여백과 단 구성을 눈으로만 어림잡으면 실제 Figma 작업으로 옮길 때 비율이 무너지기 쉬웠습니다.",
      friction: "단순 이미지 설명만으로는 디자인 작업에 바로 쓸 수 있는 수치(격자 선과 비율)가 나오지 않았습니다.",
      decision: "React 화면 위에 격자를 겹쳐 확인하고, 판정 지침을 다듬어 결과 격자를 SVG로 내보내 Figma에서 바로 불러올 수 있도록 연결했습니다.",
      verification: "여러 포스터 이미지를 입력해 격자 오버레이 표시와 SVG 내보내기 흐름을 실제 앱 화면에서 확인했습니다.",
    },
  },

  // ===== 07~10: 라이브 PWA · 퍼즈 테스트 검증 · 광고 경쟁 PT 수상작 =====
  {
    slug: "matong-ledger",
    coverImage: assetPath("/assets/work-covers/matong-ledger-v4-modulabs.png"),
    title: "마통 탈출 가계부 PWA",
    tier: "tier1",
    group: "live",
    category: "라이브 앱 · PWA",
    year: "2026",
    oneLiner: "민감한 마이너스통장 기록을 외부 서버 없이 기기에만 저장하는 홈 화면 PWA. SE3 실사용 버그를 커밋으로 직접 해결",
    summary:
      "외부 서버에 금융 기록을 남기지 않고 폰 홈 화면에 설치해 쓰는 로컬 전용 마이너스통장 가계부 PWA입니다.",
    details: [
      "manifest.webmanifest와 180·512px 아이콘을 구성해 별도 앱스토어 없이 스마트폰 홈 화면 앱(standalone)으로 바로 실행되도록 만들었습니다.",
      "실제 아이폰 SE3(375×667)에서 쓰며 발견한 입력 시트 넘침 문제를 화면 높이에 맞게 재조정하고, 고정비·정기 수입이 마통 잔액에 정확히 합산되도록 로직을 고쳤습니다.",
      "로컬 전용 저장(localStorage)의 데이터 유실 불안을 줄이기 위해 저장 위치를 화면에 명시하고, 첫 화면에 원클릭 백업 붙여넣기 복원 버튼을 배치했습니다.",
    ],
    tags: ["PWA", "HTML/JS", "localStorage", "Mobile UX"],
    liveUrl: "https://young701.github.io/matong-ledger/",
    repoUrl: "https://github.com/young701/matong-ledger",
    image: assetPath("/assets/matong-ledger-screen.png"),
    flowSteps: ["기기 전용 로컬 입력", "지출·고정비·정기수입 합산", "원클릭 백업 · 복원"],
    narrative: {
      problem: "기존 가계부 앱은 기능이 무겁고, 민감한 마이너스통장 잔액과 지출 내역을 외부 서버·계정에 연동해야 하는 부담이 컸습니다.",
      friction: "실제 아이폰 SE3(375×667)에서 입력 시트가 화면 밖으로 밀렸고, 초기 버전에서는 고정비와 정기 수입이 마통 잔액 계산에 반영되지 않는 버그가 있었습니다. 기기 저장 방식이라 백업 불안도 컸습니다.",
      decision: "로그인·서버를 아예 배제한 단일 파일 PWA로 설계해 프라이버시와 속도를 확보했습니다. SE3 기준으로 시트 크기를 다시 잡고, 잔액 합산 식을 수정한 뒤 첫 화면에 저장 위치 안내와 백업 붙여넣기 버튼을 넣었습니다.",
      verification: "실제 스마트폰 홈 화면에 설치해 지출·수입·고정비·정기 수입 입력 후 잔액 변화와 백업 복원을 직접 테스트하며 3차례 커밋으로 마감했습니다.",
    },
  },
  {
    slug: "instant-frame",
    coverImage: assetPath("/assets/work-covers/instant-frame-v4-modulabs.png"),
    title: "인스턴트 프레임 · 크롭 퍼즈 테스트 웹 앱",
    tier: "tier2",
    group: "live",
    category: "라이브 앱 · 테스트 검증",
    year: "2026",
    oneLiner: "4종 즉석사진 프레임 웹 앱과, AI 작성 크롭 수학 코드를 10,000회 무작위 퍼즈 테스트로 검증한 사례",
    summary:
      "사진을 4가지 즉석사진 프레임(Classic·Mini·Square·Wide)에 맞춰 자르고 벽면 배경 위에 배치하는 단일 파일 웹 앱입니다.",
    details: [
      "단일 HTML 파일로 어디서나 열리도록 만들되, 확대·이동·크롭 좌표 계산이 이미지 경계를 벗어나지 않는지 Node.js 단위 테스트(crop.test.mjs)를 따로 작성했습니다.",
      "10,000회 무작위 입력 퍼즈 테스트(Fuzz Test)로 모든 해상도·비율 조합에서 좌표 오차가 없음을 확인하고, 벽면과 프레임 톤을 미세 조정해 GitHub Pages에 배포했습니다.",
      "AI가 생성한 수학 로직을 눈대중으로 넘기지 않고 자동 검증 하네스로 증명하는 습관을 보여주는 대표 사례입니다.",
    ],
    tags: ["HTML/Canvas", "Fuzz Test", "Node Assert", "Live"],
    liveUrl: "https://young701.github.io/instant-frame/",
    repoUrl: "https://github.com/young701/instant-frame",
    image: assetPath("/assets/instant-frame-screen.png"),
    galleryImages: [
      { src: assetPath("/assets/instant-frame.webp"), caption: "Classic·Mini·Square·Wide 4종 즉석사진 프레임 배치 결과" },
    ],
    flowSteps: ["4종 프레임 · 줌/이동", "10,000회 크롭 퍼즈 테스트", "단일 파일 배포"],
    narrative: {
      problem: "사진을 즉석사진 비율에 맞춰 확대·크롭할 때, AI가 작성한 좌표 계산 코드는 특정 비율이나 극단적 줌에서 여백이 비거나 이미지 밖을 참조하는 버그가 숨기 쉽습니다.",
      friction: "눈대중으로 사진 2~3장만 넣어 봐서는 엣지 케이스(세로 긴 사진, 최대 줌 후 드래그)의 좌표 오차를 잡을 수 없었습니다.",
      decision: "단일 HTML 안에 크롭 수학 블록을 분리 표기하고, 외부에서 crop.test.mjs가 해당 코드를 읽어 10,000회 무작위 해상도·줌·오프셋으로 경계값 테스트를 돌리게 만들었습니다.",
      verification: "정사각 중앙 크롭(4000×3000→79×79), 줌 앵커 고정, 10,000회 랜덤 퍼즈 테스트가 모두 통과(crop ok)하는 것을 확인했습니다.",
    },
    codeSnippet: {
      filename: "crop.test.mjs (발췌)",
      caption: "단일 HTML의 크롭 수학 코드를 추출해 10,000회 무작위 해상도·줌 경계값을 검증하는 퍼즈 테스트",
      code: `// Fuzz: clamp 이후 크롭 영역이 항상 원본 이미지 안에 머무는지 10,000회 검증
for (let i = 0; i < 10000; i++) {
  const iw = 100 + Math.random() * 5000, ih = 100 + Math.random() * 5000;
  const [pw, ph] = Math.random() < 0.5 ? [79, 79] : [46, 62];
  const c = clamp({ z: Math.random() * 6 - 1, ox: Math.random() * 400 - 300, oy: Math.random() * 400 - 300 }, iw, ih, pw, ph);
  const [sx, sy, sw, sh] = srcRect(c, iw, ih, pw, ph);
  assert.ok(sx >= -1e-6 && sy >= -1e-6 && sx + sw <= iw + 1e-6 && sy + sh <= ih + 1e-6);
}`,
    },
  },
  {
    slug: "medicheck-imc-pt",
    coverImage: assetPath("/assets/work-covers/medicheck-imc-pt-v4-modulabs.png"),
    title: "WE DID, MEDI CHECK · 한국건강관리협회 IMC 경쟁 PT",
    tier: "tier2",
    group: "build",
    category: "IMC 경쟁 PT · 장려상 (팀 수상)",
    year: "2023",
    oneLiner: "일회성 SNS 소비 한계를 진단하고, ME(건강증진 인지) → WE(친밀한 브랜드 확산) 2단계 온·오프라인 IMC 캠페인을 제안한 53p 경쟁 PT",
    summary:
      "대학생 광고 연합동아리 온애드(ONAD) 4팀으로 참여한 한국건강관리협회 MEDI CHECK 브랜드 이미지 제고 및 온라인 홍보 방안 기획서(장려상 수상)입니다.",
    details: [
      "자체 설문(N=107, N=76)으로 메디체크 SNS 미인지 94%·재방문 저조 원인을 일회성 경품 이벤트 구조로 진단하고, 4가지 체크포인트(인터랙티브·YOUNG한 소구·긍정 메시지·온오프라인 연계)를 수립했습니다.",
      "STEP 1 ME 캠페인(버스 QR 창문 광고, 유튜브 ‘데일리 MEDI썰’, 성수 팝업 ‘What's in MEDI?’, 카카오톡 금액권 기프티콘·카카오같이가치)과 STEP 2 WE 캠페인(MEDI CAMPUS, 로고젝터, 전국 9개 권역 릴레이 러닝 ‘Ready? Checkmate!’, 홍대 기부 조형물 ‘MEDI 체크인’, ‘오건완’ AR 필터)을 설계했습니다.",
      "채널별 상세 실행 예산(버스·팝업·캠퍼스·로고젝터·옥외 기부·영상 광고)과 2023 하반기~2024 상반기 1년 전체 타임라인까지 구체화했습니다.",
    ],
    tags: ["IMC 기획", "경쟁 PT", "장려상", "온·오프라인 캠페인", "53p PDF"],
    href: assetPath("/assets/medicheck-imc-pt.pdf"),
    external: true,
    linkLabel: "기획서 PDF 전체 보기 (53p)",
    image: assetPath("/assets/medicheck-pt-preview.png"),
    note: "ONAD(온애드) 4팀 공동 기획서(2023 한국건강관리협회 MEDI CHECK 경쟁 PT 장려상 팀 수상)입니다.",
    flowSteps: ["설문 진단 · 4대 전략 수립", "ME(인지) → WE(확산) 2단계 IMC", "채널별 예산 · 1년 타임라인 설계"],
    narrative: {
      problem: "한국건강관리협회 메디체크의 기존 SNS는 일회성 경품·OX 퀴즈 위주로 운영되어 신규 팔로워 유입이 정체되고, 타깃이 이벤트 당첨만 확인하고 이탈하는 문제가 있었습니다.",
      friction: "자체 설문에서 응답자의 94%(N=107)가 메디체크 SNS 계정을 알지 못했고, 방문자 중 3회 이상 재방문은 9%(N=76)에 그쳤습니다. 또 약사법상 건강검진 상품은 카카오톡 선물하기 금지 항목에 해당해 온라인 확산 수단에도 제약이 있었습니다.",
      decision: "불안 심리를 자극하는 건강 공포 소구 대신 긍정적·참여형 메시지로 전환해 ME(건강증진 기업 인지) → WE(일상 속 친밀한 체크메이트 확산) 2단계 IMC를 설계했습니다. 카카오톡 선물하기는 금액권 형태와 카카오같이가치 공익 제휴로 제약을 풀어냈습니다.",
      verification: "온·오프라인 12개 실행안 각각의 타깃 동선, 대관·제작·매체비 상세 견적, 2023년 6월~2024년 6월 1년 통합 타임라인을 53페이지 기획서로 완성해 2023 MEDI CHECK 경쟁 PT 장려상을 수상했습니다.",
    },
  },
  {
    slug: "mabo-imc-pt",
    coverImage: assetPath("/assets/work-covers/mabo-imc-pt-v4-modulabs.png"),
    title: "마보행 열차 · 마보(MABO) IMC 경쟁 PT",
    tier: "tier2",
    group: "build",
    category: "IMC 경쟁 PT · 우수상 (팀 수상)",
    year: "2023",
    oneLiner: "정적인 명상 이미지를 깨고, 2025세대의 일상 지하철을 출발→환승→도착 3단계 IMC 여정으로 엮어낸 57p 커뮤니케이션 전략 기획서",
    summary:
      "대학생 광고 연합동아리 온애드(ONAD) 마보 4팀으로 참여한 ‘MZ세대 대상 마보 인지도 제고 및 앱 설치 유도’ 커뮤니케이션 전략 기획서(우수상 수상)입니다.",
    details: [
      "포스트 코로나 이후 명상 검색량 하락과 ‘혼자·정적·종교적’이라는 진입장벽을 진단하고, 2025세대의 커뮤니티 연대감과 슈퍼앱 확장 가능성에서 인사이트를 도출했습니다.",
      "‘명상을 향한 첫 보, 마보행 열차입니다’ 콘셉트 아래 출발(한강 구간 지하철 10초 음성광고 PSM) → 환승(지인 추천·오픈채팅 연대·MaBOTI 테스트·디톡스 티저) → 도착(나만의 명상 노선도 MABOWAY·마보TV·마보 챌린지·MaiBook) 3단계 IMC를 설계했습니다.",
      "상황분석·문제도출·인사이트·콘셉트·단계별 IMC 실행안까지 57페이지 분량의 통합 커뮤니케이션 전략을 완성했습니다.",
    ],
    tags: ["IMC 기획", "경쟁 PT", "우수상", "MZ 타깃 전략", "57p PDF"],
    href: assetPath("/assets/mabo-imc-pt.pdf"),
    external: true,
    linkLabel: "기획서 PDF 전체 보기 (57p)",
    image: assetPath("/assets/mabo-pt-preview.png"),
    note: "ONAD(온애드) 마보 4팀 공동 기획서(2023 마보 경쟁 PT 우수상 팀 수상)입니다.",
    flowSteps: ["출발 · 한강 지하철 음성광고(PSM)", "환승 · MaBOTI · 커뮤니티 유입", "도착 · MABOWAY 루틴 습관화"],
    narrative: {
      problem: "명상 앱 ‘마보’는 MZ세대에게 ‘정적이고 혼자 하는 어려운 활동’이라는 선입견이 강해 포스트 코로나 이후 신규 인지도와 앱 설치 유입이 둔화되고 있었습니다.",
      friction: "단순 기능 홍보만으로는 자기관리·커뮤니티 경험을 중시하는 2025세대가 명상을 일상의 습관으로 받아들이기 어려웠습니다.",
      decision: "매일 타는 지하철을 동적 메타포로 삼아 ‘명상을 향한 첫 보, 마보행 열차입니다’ 콘셉트를 세우고, 한강 구간 10초 음성광고(출발)→성격 테스트·지인 추천·커뮤니티(환승)→개인 명상 노선도 MABOWAY(도착)로 이어지는 3단계 IMC를 구성했습니다.",
      verification: "상황분석·문제도출·인사이트·콘셉트·단계별 IMC 실행안까지 57페이지 최종 기획서로 완성해 2023 마보 경쟁 PT 우수상을 수상했습니다.",
    },
  },

  // ===== 11~16: Colab 데이터 · 자동화 랩 (6건 — 3대 패턴으로 그룹화) =====
  {
    slug: "multicultural-sns-campaign",
    coverImage: assetPath("/assets/work-covers/multicultural-sns-campaign-v4-modulabs.png"),
    title: "다문화 SNS 캠페인 기획 파이프라인",
    tier: "lab",
    group: "colab",
    category: "Colab 랩 · 구조화 출력",
    year: "2026",
    oneLiner: "소량 표본 테스트 → Pydantic/JSON 댓글 분류 → 시각화 → 캠페인 브리프·이미지 프롬프트 → ZIP 패키징",
    summary:
      "영상 정보와 댓글을 수집해 소량 사전 테스트 → Pydantic/JSON 스키마 댓글 분류 → 시각화 → 캠페인 브리프 → 이미지 프롬프트까지 연결한 파이프라인입니다.",
    details: [
      "Pydantic/JSON 스키마로 LLM 출력을 고정해 후속 차트·브리프 생성 단계에서 파싱 오류가 나지 않도록 설계했습니다.",
      "본 실행 전 소량 표본(Sample)으로 분류 기준을 먼저 검증해 불필요한 API 비용 낭비와 오분류를 줄였습니다.",
      "Colab 런타임이 해제되어도 중간 데이터를 다시 불러오는 재로드 코드와 최종 산출물 ZIP 일괄 패키징을 함께 구성했습니다.",
    ],
    tags: ["Google Colab", "Python", "Pydantic/JSON", "시각화"],
    href: "https://colab.research.google.com/drive/19G_GphvQ9MveH1V40eAJI9cK3XMjYCoL",
    external: true,
    linkLabel: "Colab 원문 보기",
    flowSteps: ["YouTube 댓글 수집", "Pydantic/JSON 구조화 분류", "브리프 · 프롬프트 · ZIP"],
    narrative: {
      problem: "SNS 댓글 반응에서 캠페인 인사이트를 뽑아 브리프와 시안 프롬프트까지 잇는 과정이 분절돼 있었습니다.",
      friction: "자유 텍스트로 댓글을 분류하면 출력 형식이 들쭉날쭉해 차트 코드가 깨졌고, Colab 런타임이 끊기면 처음부터 다시 돌려야 했습니다.",
      decision: "소량 표본으로 먼저 기준을 검증한 뒤 Pydantic/JSON 스키마를 강제하고, 중간 데이터 재로드와 최종 ZIP 패키징을 추가했습니다.",
      verification: "수집→분류→시각화→브리프→ZIP 패키징 전체 파이프라인을 Colab 노트북으로 구성해 검증했습니다.",
    },
  },
  {
    slug: "youtube-culture-analysis",
    coverImage: assetPath("/assets/work-covers/youtube-culture-analysis-v4-modulabs.png"),
    title: "YouTube 댓글 · 문화 인식 분석",
    tier: "lab",
    group: "colab",
    category: "Colab 랩 · 배치 · 재개",
    year: "2026",
    oneLiner: "대량 댓글을 배치 단위로 나누어 처리하고, API·런타임 중단 시 저장 지점부터 이어 돌리는 Resume 파이프라인",
    summary:
      "대량 댓글 수집·정제, 표본 테스트, 배치 처리와 중간 저장·재개(Resume) 코드를 포함해 워드클라우드·해석 보고서까지 연결했습니다.",
    details: [
      "실습 중 API 호출 제한이나 Colab 무료 런타임 종료가 발생해도 중간 저장 파일에서 이어서 실행할 수 있는 Resume 구조를 구현했습니다.",
      "수백~수천 건 댓글을 한 번에 넣지 않고 배치(Batch) 단위로 분할 처리해 토큰 초과와 타임아웃 오류를 예방했습니다.",
      "분류 결과를 워드클라우드 시각화와 텍스트 해석 보고서 초안으로 자동 연결해 비전공자도 결과를 바로 읽을 수 있게 구성했습니다.",
    ],
    tags: ["Google Colab", "Python", "배치·재개 처리"],
    href: "https://colab.research.google.com/drive/1LlnnZPISlytjvpqXlf_66H_H546viQo-",
    external: true,
    linkLabel: "Colab 원문 보기",
    flowSteps: ["대량 댓글 수집·정제", "배치 처리 · 중간 저장(Resume)", "워드클라우드 · 해석 보고서"],
    narrative: {
      problem: "수백~수천 개 댓글을 LLM에 한 번에 넘기면 토큰 한도나 타임아웃으로 전체 작업이 날아갔습니다.",
      friction: "비전공자 실습 환경(Colab 무료 런타임)에서는 중간 끊김이 일상적으로 발생했습니다.",
      decision: "소량 표본 사전 테스트 후 배치 단위로 나눠 처리하고, 각 배치마다 중간 저장해 재실행 시 이어서 돌도록 설계했습니다.",
      verification: "중간 저장·재개 코드와 워드클라우드·보고서 생성 흐름을 Colab에서 확인했습니다.",
    },
  },
  {
    slug: "kbo-shorts-storyboard",
    coverImage: assetPath("/assets/work-covers/kbo-shorts-storyboard-v4-modulabs.png"),
    title: "KBO 숏츠 지표 · 프레임 분석 & 스토리보드",
    tier: "lab",
    group: "colab",
    category: "Colab 랩 · 멀티모달",
    year: "2026",
    oneLiner: "YouTube 반응 지표와 yt-dlp·OpenCV 영상 프레임을 묶어 데이터 근거가 담긴 숏츠 스토리보드 초안을 생성",
    summary:
      "YouTube 반응 지표 계산과 yt-dlp·OpenCV 영상 프레임 추출, AI 해석을 스토리보드 초안으로 연결했습니다.",
    details: [
      "조회수·좋아요율·댓글률·참여율 수치와 실제 영상 프레임을 함께 입력으로 묶어 감에 의존하던 숏츠 기획을 근거 기반으로 전환했습니다.",
      "yt-dlp로 영상을 확보하고 OpenCV로 핵심 장면을 자동 추출해, LLM이 실제 시각 구성을 보고 장면 전환과 훅을 분석하도록 설계했습니다.",
      "분석 결과를 바탕으로 다음 숏츠 제작에 바로 활용할 수 있는 컷별 스토리보드 초안까지 자동 생성합니다.",
    ],
    tags: ["Google Colab", "yt-dlp", "OpenCV", "스토리보드"],
    href: "https://colab.research.google.com/drive/1DBFYwc5OszpQwcQvgcGONyxYZNnLA852",
    external: true,
    linkLabel: "Colab 원문 보기",
    flowSteps: ["YouTube 반응 지표 계산", "yt-dlp · OpenCV 프레임 추출", "근거 기반 스토리보드 초안"],
    narrative: {
      problem: "숏츠 영상은 제목과 수치만 봐서는 어떤 시각 장면이 반응을 이끌었는지 알기 어려웠습니다.",
      friction: "영상 URL만 텍스트로 넘기면 AI가 실제 화면 구성을 보지 못한 채 추측으로 답했습니다.",
      decision: "yt-dlp와 OpenCV로 핵심 프레임을 직접 추출해 반응 지표와 함께 AI 분석 입력으로 결합했습니다.",
      verification: "반응 지표 산출, 프레임 추출, 스토리보드 텍스트 생성 파이프라인을 Colab 코드로 구현했습니다.",
    },
  },
  {
    slug: "stadium-goods-planning",
    coverImage: assetPath("/assets/work-covers/stadium-goods-planning-v4-modulabs.png"),
    title: "구장 이미지 분석 · 굿즈 · 이벤트 기획",
    tier: "lab",
    group: "colab",
    category: "Colab 랩 · 멀티모달",
    year: "2026",
    oneLiner: "네이버 이미지 수집·중복 제거·Gemini 시각 분류 교차표를 팬 경험·굿즈·이벤트 기획 입력으로 연결",
    summary:
      "네이버 이미지 검색 메타데이터 수집·중복 제거·Gemini 시각 분류 교차표와 차트 결과를 팬 경험·굿즈·구장 이벤트 기획안으로 연결했습니다.",
    details: [
      "네이버 이미지 검색 메타데이터에서 중복 이미지와 무관한 후보를 먼저 정제한 뒤 분석 대상 이미지를 내려받도록 구성했습니다.",
      "Gemini Vision으로 구장 현장 이미지를 시각 카테고리별로 분류하고, 결과를 교차표(Cross-tab)와 차트로 요약했습니다.",
      "정량 분류된 시각 트렌드를 팬 경험·굿즈·구장 이벤트 기획안 초안의 직접적인 근거 입력으로 연결했습니다.",
    ],
    tags: ["Google Colab", "Gemini Vision", "교차표 · 기획"],
    href: "https://colab.research.google.com/drive/1Rvb4_ebijxkn6YS74-GEfDmc4Eze1E71",
    external: true,
    linkLabel: "Colab 원문 보기",
    flowSteps: ["이미지 검색 · 중복 제거", "Gemini Vision 분류 · 교차표", "굿즈 · 이벤트 기획안"],
    narrative: {
      problem: "팬 경험·굿즈 기획 시 현장 이미지를 수작업으로 분류해 트렌드를 파악하는 데 시간이 오래 걸렸습니다.",
      friction: "검색 결과에 중복 이미지와 무관한 컷이 섞여 있어 바로 분석에 쓰기 어려웠습니다.",
      decision: "메타데이터 기반 중복 제거 후 Gemini Vision으로 시각 분류해 교차표·차트로 요약하고 기획 입력으로 연결했습니다.",
      verification: "이미지 수집·중복 제거·시각 분류·교차표 생성 흐름을 Colab에서 구성했습니다.",
    },
  },
  {
    slug: "baseball-uniform-rebranding",
    coverImage: assetPath("/assets/work-covers/baseball-uniform-rebranding-v4-modulabs.png"),
    title: "야구 유니폼 리브랜딩 워크플로우",
    tier: "lab",
    group: "colab",
    category: "Colab 랩 · 멀티모달",
    year: "2026",
    oneLiner: "유니폼 시각 요소 분석 결과를 가상 구단 콘셉트 브리프와 영문 이미지 생성 프롬프트로 변환",
    summary:
      "유니폼 이미지 시각 항목별 분석 결과를 가상 구단의 콘셉트 브리프와 영문 이미지 프롬프트로 연결한 기획 과제입니다.",
    details: [
      "실제 구단 의뢰가 아닌 가상 구단 콘셉트 과제로, 유니폼 이미지를 색상·패턴·타이포그래피 항목별로 먼저 구조화해 분석했습니다.",
      "시각 분석 결과를 모호한 형용사 대신 일관된 디자인 언어의 콘셉트 브리프로 변환하는 단계를 분리했습니다.",
      "브리프 핵심 요소를 이미지 생성 모델이 잘 이해하는 영문 프롬프트로 자동 변환하는 파이프라인을 구성했습니다.",
    ],
    tags: ["Google Colab", "시각 분석", "콘셉트 브리프"],
    href: "https://colab.research.google.com/drive/1OpBEQ8LJuGWyl_6YIkuzbsL9doR5vIdc",
    external: true,
    linkLabel: "Colab 원문 보기",
    flowSteps: ["유니폼 시각 항목 분석", "가상 구단 콘셉트 브리프", "영문 이미지 프롬프트"],
    narrative: {
      problem: "브랜드 리브랜딩 시 기존 시각 자산의 특징을 구조화해 새 시안 프롬프트로 옮기는 기준이 필요했습니다.",
      friction: "모호한 형용사 위주의 프롬프트는 매번 일관성 없는 시안을 만들어 냈습니다.",
      decision: "유니폼 이미지를 색상·패턴·타이포 항목별로 먼저 분해한 뒤, 그 결과를 브리프와 영문 프롬프트로 단계 변환했습니다.",
      verification: "가상 구단 설정 하에 분석→브리프→프롬프트 변환 흐름을 확인했습니다.",
    },
  },
  {
    slug: "drive-file-classifier",
    coverImage: assetPath("/assets/work-covers/drive-file-classifier-v4-modulabs.png"),
    title: "AI 기반 Drive 파일 분류 자동화",
    tier: "lab",
    group: "colab",
    category: "Colab 랩 · 배치 · 재개",
    year: "2026",
    oneLiner: "Google Drive 파일 목록을 배치 단위 Gemini JSON 분류로 폴더 생성·이동·중복 파일명 처리까지 연결",
    summary:
      "Google Drive 파일 목록을 배치 단위로 나누어 Gemini JSON 분류 결과에 따라 폴더 생성·파일 이동·중복 파일명 번호 부여를 자동화하는 실험입니다.",
    details: [
      "대량 파일을 한 번에 처리하지 않고 배치 단위로 나누어 Gemini JSON 구조화 분류 후 폴더 생성과 파일 이동을 자동화했습니다.",
      "같은 이름의 파일이 덮어쓰기 되지 않도록 중복 파일명 자동 번호 부여 안전장치를 추가했습니다.",
      "파일명 기반 자동 분류의 한계(모호한 파일명 오분류 가능성)와 오류 복구 지점을 함께 점검했습니다.",
    ],
    tags: ["Google Colab", "Drive API", "JSON 배치"],
    href: "https://colab.research.google.com/drive/1Da_PM7wKgR06ISwtB8sugvT2tSDfkfXw",
    external: true,
    linkLabel: "Colab 원문 보기",
    flowSteps: ["Drive 목록 배치 분할", "Gemini JSON 분류", "폴더 생성 · 이동 · 중복 처리"],
    narrative: {
      problem: "정리되지 않은 Google Drive 파일을 사람이 하나씩 폴더별로 옮기는 반복 작업을 자동화하고자 했습니다.",
      friction: "파일명만으로는 내용이 모호한 문서가 많고, 같은 이름 파일이 겹치거나 중간에 멈추면 복구가 까다로웠습니다.",
      decision: "목록을 배치로 나누어 JSON 분류 결과를 받고, 중복 파일명에는 자동 번호를 부여하는 안전장치를 두었습니다.",
      verification: "배치 분할 분류·폴더 생성·중복 처리 로직과 파일명 기반 분류의 한계를 함께 점검했습니다.",
    },
  },
];

// Colab 3대 패턴 요약 (Work 하단 Lab 섹션용)
export const COLAB_PATTERNS = [
  {
    id: "structured",
    label: "PATTERN 01",
    title: "Pydantic / JSON 구조화 출력",
    desc: "자유 텍스트 대신 스키마를 강제해 분류→차트→브리프→ZIP 패키징이 끊기지 않게 연결합니다.",
    slugs: ["multicultural-sns-campaign"],
  },
  {
    id: "batch-resume",
    label: "PATTERN 02",
    title: "표본 테스트 · 배치 · 중단 재개(Resume)",
    desc: "대량 데이터를 배치로 나누고 중간 저장을 두어 무료 런타임이나 API가 끊겨도 이어서 실행합니다.",
    slugs: ["youtube-culture-analysis", "drive-file-classifier"],
  },
  {
    id: "multimodal",
    label: "PATTERN 03",
    title: "멀티모달 영상 · 이미지 분석",
    desc: "yt-dlp·OpenCV 프레임 추출과 Gemini Vision 시각 분류로 수치와 화면을 함께 기획 근거로 바꿉니다.",
    slugs: ["kbo-shorts-storyboard", "stadium-goods-planning", "baseball-uniform-rebranding"],
  },
];

// /craft/[slug] 호환용 데이터 (PROJECTS와 동기화)
export const CRAFT_ITEMS: DongyeongCraftItem[] = PROJECTS.filter((p) => p.tier !== "lab").map((p) => ({
  slug: p.slug,
  title: p.title,
  date: `${p.year} · ${p.category}`,
  theme: "light",
  position: "bottom",
  aspect: 16 / 10,
  image: p.image,
  badge: p.liveUrl ? "Live" : p.category,
  summary: p.oneLiner,
  details: [p.narrative.problem, p.narrative.decision, p.narrative.verification],
  tags: p.tags,
  href: p.href || `/projects/${p.slug}`,
  flowSteps: p.flowSteps,
}));

export const NOTES: DongyeongNote[] = [
  {
    id: "1",
    label: "VERIFICATION",
    title: "AI가 짠 코드와 수치를 믿기 전에 검증하는 3가지 습관",
    summary: "1만 회 크롭 퍼즈 테스트(crop.test.mjs), 비공개 좋아요 제외·중앙값 병기, 원문·해설 분리 사례.",
    blocks: [
      {
        type: "p",
        text: "AI 코딩 도구는 그럴듯한 코드와 수치를 빠르게 만들어 주지만, 경계값 버그나 통계 왜곡까지 알아서 막아주지는 않습니다. 저는 도구를 만들 때마다 ‘어디서 틀릴 수 있는지’를 먼저 정해 검증 장치를 붙입니다.",
      },
      {
        type: "h2",
        text: "1) 10,000회 무작위 퍼즈 테스트 (인스턴트 프레임)",
      },
      {
        type: "code",
        caption: "young701/instant-frame/crop.test.mjs",
        text: `for (let i = 0; i < 10000; i++) {
  const iw = 100 + Math.random() * 5000, ih = 100 + Math.random() * 5000;
  const c = clamp({ z: Math.random() * 6 - 1, ox: ..., oy: ... }, iw, ih, pw, ph);
  const [sx, sy, sw, sh] = srcRect(c, iw, ih, pw, ph);
  assert.ok(sx >= -1e-6 && sy >= -1e-6 && sx + sw <= iw + 1e-6 && sy + sh <= ih + 1e-6);
}`,
      },
      {
        type: "h2",
        text: "2) 결측치 제외와 중앙값 병기 (매거진 AI 분석 대시보드)",
      },
      {
        type: "p",
        text: "비공개 좋아요를 0으로 채우면 실제 반응이 없는 것처럼 왜곡되고, 평균만 보면 바이럴 게시물 1~2건에 전체 수치가 끌려갑니다. 비공개 값은 계산에서 제외하고 평균과 중앙값을 나란히 두어 해석 오류를 막았습니다.",
      },
      {
        type: "h2",
        text: "3) 원문과 AI 보충 설명의 분리 (개인 학습자료)",
      },
      {
        type: "p",
        text: "교안·녹취로 복습본을 만들 때도 원문과 AI가 덧붙인 설명을 섞지 않고 분리해, 출처와 미확인 항목을 따로 남겼습니다.",
      },
    ],
  },
  {
    id: "2",
    label: "REAL-WORLD ITERATION",
    title: "실사용에서 잡은 버그들: 아이폰 SE3(375px)와 로컬 가계부 PWA",
    summary: "시제품에서 멈추지 않고 직접 스마트폰에 설치해 쓰며 고친 실제 커밋 기록.",
    blocks: [
      {
        type: "p",
        text: "데스크톱 브라우저에서 그럴듯해 보이는 시제품도 실제 스마트폰에 설치해 들고 나가면 문제가 바로 드러납니다.",
      },
      {
        type: "p",
        text: "마통 탈출 가계부(matong-ledger)는 아이폰 SE3(375×667)에서 직접 쓰다가 입력 시트가 화면 밖으로 넘치고 고정비·정기 수입이 잔액에서 빠지는 문제를 잡아 수정했고, 로컬 저장 불안을 줄이기 위해 첫 화면에 원클릭 백업 붙여넣기 버튼을 더했습니다.",
      },
    ],
  },
  {
    id: "3",
    label: "FACILITATION",
    title: "모두의연구소 AX 보조강사: 정답 대신 질문으로 풀어내는 실습 지원",
    summary: "“Share Value, Grow Together” 철학에 맞춰 비전공자 학습자의 막힘을 함께 푸는 현장 코칭 계획.",
    blocks: [
      {
        type: "img",
        src: assetPath("/assets/profile.webp"),
      },
      {
        type: "h2",
        text: "지식 전달자가 아닌 촉진자(Facilitator)로",
      },
      {
        type: "p",
        text: "실습 현장에서 학습자가 오류를 만났을 때 정답 코드만 던져주면 다음 과제에서 다시 막힙니다. 저는 먼저 학습자가 만들려는 목적과 이미 시도한 흐름을 듣고, 입력·외부 연결·출력 중 멈춘 지점을 함께 짚겠습니다.",
      },
      {
        type: "h2",
        text: "질문과 체크리스트로 스스로 검증하는 힘 기르기",
      },
      {
        type: "p",
        text: "과제를 실행 가능한 작은 단위로 나누고, AI 답변을 원자료와 대조할 기준을 질문으로 끌어내겠습니다. 실습이 끝난 뒤에는 학습자가 다음 할 일을 자신의 말로 정리하도록 안내하며 함께 성장하는 문화를 만들겠습니다.",
      },
    ],
  },
];
