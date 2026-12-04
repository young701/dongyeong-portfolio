# 임동영 AX 포트폴리오 — 상세 구현 설계서 (Implementation Spec)

- **목적**: [MASTER_SOLUTION_MATRIX.md](./MASTER_SOLUTION_MATRIX.md)의 40개 1:1 해결 방안을 **실제 파일·데이터 스키마·UI 규격·문장 Before/After·검증 기준** 수준까지 구체화한 실행 청사진.
- **원칙**: 로컬에서만 구현·검증(라이브 사이트 자동 배포 금지), `git` 명령은 사용자 확인 후 실행.

---

## 1. 데이터 아키텍처 통합 설계 (`src/data/dongyeong.ts`)

### 현재 문제 (`C1, C3, C10, C13, C15, C16`)
- `PROJECTS`(12건)와 `CRAFT_ITEMS`(10건)가 이중 관리되어 항목이 어긋나고, 프로젝트 설명이 `summary` 1줄 + `details[]` 1~3줄에 불과함.

### 상세 구현 스펙
`PROJECTS`를 단일 진실 원천(Single Source of Truth)으로 통합하고, 모든 항목이 **4단 서사 + 계층(Tier) + 필터 그룹 + 시각화 흐름도**를 갖도록 스키마 확장:

```ts
export type ProjectTier = "tier1" | "tier2" | "lab";
export type ProjectGroup = "live" | "build" | "colab";

export interface DongyeongProject {
  slug: string;
  title: string;
  tier: ProjectTier;          // tier1(심층 4건) | tier2(핵심 빌드 4건) | lab(Colab 3대 패턴 6건)
  group: ProjectGroup;        // Work 필터 칩 연동: 전체 / 라이브 앱 / 개인 제작 / Colab 랩
  category: string;
  year: string;
  oneLiner: string;           // Work List 행에 바로 노출되는 1줄 핵심 문제·해결 요약
  tags: string[];
  liveUrl?: string;           // 실제 체험 가능한 배포 주소 (GitHub Pages / Vercel)
  repoUrl?: string;           // 공개 GitHub 레포 주소
  detailHref?: string;        // 전용 케이스 스터디 경로 (/work/dashboard, /work/slot-machine)
  image?: string;             // assetPath("/assets/...")
  flowSteps: [string, string, string]; // 이미지 없는 카드에서도 시각적으로 표시할 3단계 흐름도
  // 4단 서사 (Why · Friction · Decision · Verification)
  narrative: {
    problem: string;          // 어떤 현실 문제를 풀려 했는가
    friction: string;         // 개발·실사용 중 실제로 부딪힌 막힘/오류
    decision: string;         // 왜 이 구조·도구를 선택했는가 (Trade-off)
    verification: string;     // 어떤 기준·테스트로 결과를 검증했는가
  };
  codeSnippet?: {             // 핵심 설계 증거 (예: G1~G5 게이트, crop.test.mjs 1만 회 퍼즈 테스트)
    filename: string;
    caption: string;
    code: string;
  };
}
```

### 신규 편입 GitHub 프로젝트 & 에셋 파이프라인
1. **`ai-study-media/slot-machine/og.jpg`** → `public/assets/slot-machine-og.jpg`로 추출 저장.
2. **`young701/instant-frame/assets/wall.webp`, `frame-classic.webp`** → `public/assets/instant-frame-wall.webp` 등으로 활용하거나, 라이브 앱(`matong-ledger`, `instant-frame`, `dms-script-reader`)에 `liveUrl` + `flowSteps` + 실제 커밋 기반 `narrative`를 기입.
3. **Colab 6건** → `group: "colab"`, `tier: "lab"`로 묶어 Work 하단 **‘데이터·기획 파이프라인 랩’**에서 3대 패턴(① Pydantic/JSON 구조화 출력 ② 표본 테스트·배치·중간 저장/재개 ③ 멀티모달 영상·이미지 분석)으로 그룹화해 표시.

---

## 2. 공통 상단 헤더 & 네비게이션 일원화 (`src/components/Minimap.tsx`, `src/app/globals.css`)

### 해결 대상 (`U2, U3, U8, U11, U12`)
- 좌상단 `← 뒤로` + `top: 64px` 무라벨 미니맵 + 우상단 `DARK/LIGHT`가 2단 높이(`~96px`)로 흩어져 있고, 모바일에서 본문이 뒤로 비치며, 홈 미니맵은 클릭 불가.

### 상세 구현 스펙
단일 **높이 `56px` 고정 반투명 상단 헤더 바**(`SiteHeader` / `Minimap` 통합)로 전면 개편:
- **컨테이너**: `fixed inset-x-0 top-0 z-50 h-14 border-b backdrop-blur-md`
  - 라이트: `rgba(255, 255, 255, 0.86)`, 다크: `rgba(12, 12, 12, 0.86)` → 스크롤 시 본문 비침 완전 해결.
- **좌측 슬롯**:
  - 홈(`/`): 브랜드 워드마크 `Dongyeong Lim` (클릭 시 0번 카드로 이동)
  - 서브페이지: `← 뒤로` 버튼 (`document.referrer.startsWith(origin)`일 때 `router.back()`, 아니면 `router.push("/")`)
- **중앙 슬롯**:
  - **텍스트 네비게이션 탭**: `Home` · `About` · `Work` · `Resume` · `Contact` (모바일에서는 가로 스크롤 가능한 콤팩트 탭)
  - 홈(`/`)에서 클릭 시 `onSelectFrame(idx)` 콜백으로 해당 시트로 부드럽게 이동, 서브페이지에서는 `<Link>`로 즉시 이동 + 활성 페이지 하단 밑줄/강조 + `aria-current="page"`.
  - 홈(`/`) 하단 중앙에 얇은 **진행률 바 + 6개 클릭 점(Dot)**을 두어 미니맵 감성은 유지하되 가독성 확보.
- **우측 슬롯**:
  - 테마 토글 버튼: 데스크톱 `DARK (T)` / `LIGHT (T)`, 모바일 아이콘 + 짧은 라벨 (`print-hide` 적용).
- **중복 제거**: `About`, `Dashboard`, `Resume`, `Projects/[slug]`, `Craft/[slug]`, `Slot-Machine` 본문 내부에 흩어져 있던 중복 `← Index` / `← 홈` / 상단 주황 점 버튼 정리(상세 페이지 하단 맥락 이동 버튼만 유지).

---

## 3. 메인 홈(`/`) 가로 캔버스 UX 고도화 (`src/app/page.tsx`)

### 해결 대상 (`U1, U4, U5, U6, U7, C19`)
1. **Edge Peek(다음 카드 미리보기)**:
   - 데스크톱 `updateScale`에서 카드 폭 계산 시 우측에 **다음 카드(`About`)가 10~15% 살짝 보이도록** 초기 오프셋/스케일 조정 (`Math.min((window.innerWidth * 0.78) / FRAME_W, ...)`).
2. **명시적 좌우 화살표 & 진행 표시**:
   - 화면 하단 중앙에 고정 컨트롤 바: `[ ← ]  01 / 06 · 스크롤 또는 화살표로 탐색  [ → ]`.
   - 0번 카드에서는 `←` 비활성화, 5번 카드에서는 `→` 비활성화.
3. **근접 스냅(Proximity Snap)**:
   - 스크롤 이벤트 후 `160ms` 디바운스로 현재 위치가 카드 경계에 애매하게 걸렸을 때 `Math.round(scrollPosRef.current / STEP) * STEP`으로 부드럽게 스냅(단, 사용자가 드래그 중일 때는 실행 안 함).
4. **첫 카드(Frame 0) 한국어 1줄 정체성**:
   - 큰 영문 이름 `Dongyeong Lim` (`128px`) 유지 + 아래 부제를 또렷한 한국어로 교체:
     - *Before*: `Builds AI tools and explains the workflow · Dankook Ad & PR`
     - *After*: `기획의 문제를 작동하는 AI 도구로 만들고, 비전공자와 함께 풀어냅니다 · 단국대 광고홍보`
5. **카드 호버 피드백(Frame 1~3)**:
   - `.rauno-card-link` 호버 시 테두리 색 강조(`var(--colors-gray9)`), 우하단 `↗` 아이콘 `translate(4px, -4px)`, 카드 전체 미세 상승(`translateY(-4px)`).
6. **Frame 4 (`Contact`) 정리**:
   - 중복된 4모서리 `85px` 링크 제거 → 중앙에 **`0.creative33@gmail.com`** 크게 표시 + `[이메일 복사]` + `[GitHub ↗]` + `[Contact 상세 ↗]` 배치.
7. **Frame 5 (`Thank you.`) 탈출 CTA**:
   - `Thank you.` 아래에 3개 액션 버튼 추가: `[이력서 보기]` · `[이메일 복사]` · `[← 처음으로]`.

---

## 4. 전 서브페이지 타이포그래피·폭 통일 (`globals.css`, `about`, `work`, `resume`, `notes`)

### 해결 대상 (`U9, U10, U13~U20, C5~C9, C13, C17~C20`)

### 4-1. 공통 폭 & 한국어 타이포 토큰 (`globals.css`)
- 모든 서브페이지 본문 컨테이너를 **`max-w-[920px] mx-auto px-5 sm:px-8 pt-24 pb-28`**로 통일.
- 한국어 본문 기본 크기: **`16px` (`line-height: 1.78`)**, 리드 문단 `18~19px` (`line-height: 1.7`), 섹션 제목 `22~24px` (`font-weight: 600`), 소제목 `17~18px`.
- 인쇄 CSS(`@media print`):
  - `.print-avoid-break { break-inside: avoid; page-break-inside: avoid; }`를 이력서 프로젝트·활동·강점 블록에 적용.
  - `h2, h3 { break-after: avoid; page-break-after: avoid; }`로 제목만 페이지 끝에 남는 현상 방지.

### 4-2. `/about` — 오리지널 서사 + ‘모두연 퍼실리테이션 4대 병목 플레이북’
- **섹션 1 (프로필 & 오리지널 서사)**:
  - 광고홍보 전공의 ‘수용자·선택 환경 설계’(`dms-script-reader`에서 다룬 *“플랫폼은 선택을 돕는 동시에 선택의 조건을 설계한다”*)를 AX 관점(*“AI도 어떤 입력·제약·검증 환경을 설계하느냐가 결과를 결정한다”*)으로 연결하는 2문단 서사.
- **섹션 2 (비전공자 학습 병목 4유형 & 퍼실리테이션 플레이북)** — 모두의연구소 *“Share Value, Grow Together / 정답 대신 질문과 힌트”* 철학 반영:
  1. **백지 공포** (“뭘 만들지 못 정함”) → 2시간 구현 범위로 쪼개고 주제 생성기(`G1~G5` 게이트)로 출발선 마련
  2. **프롬프트 낭비·판단 위임** (“긴 대화로 토큰 소모”) → 역할·제약·출력 형식을 1장 지침서로 고정하고 단계별 질문 유도
  3. **AI 결과 무비판 수용** (“그럴듯한 오답 수용”) → 결측치 제외·중앙값 병기(`매거진 대시보드`), 1만 회 퍼즈 테스트(`crop.test.mjs`), 원문/설명 분리 기준 공유
  4. **오류·중단 공포** (“API·런타임 에러에 포기”) → 폴백 구조와 중간 저장·재개(Resume)로 오류 지점을 함께 짚고 복구
- **섹션 3 (역량 맵 & 2023 팀 수상)**: Blender MCP 과장 문구를 현실화(“MCP 멀티 툴 연동 워크플로우 실험”)하고, 검증 가능한 실제 스택·수상 정리. (이력서 단순 복붙 제거 → 하단에 `/resume` 링크)

### 4-3. `/work` — 카테고리 필터 + 요약 카드 + 3계층(Tier) 구조 + 시각 흐름도
- **상단 필터 칩**: `전체` · `라이브 앱` · `개인 제작` · `Colab 랩`
- **List 뷰 개선**: 각 행에 **제목 + Live/카테고리 배지 + 1줄 요약(`oneLiner`) + 주요 태그 3개 + `Live ↗` 바로가기** 표시.
- **Gallery 뷰 개선**:
  - `slot-machine-og.jpg` 등 실제 이미지 적용.
  - 이미지가 없는 프로젝트는 빈 회색 박스 대신 **`flowSteps` 3단계 미니 흐름도 카드**(`[입력] → [AI 처리] → [검증/출력]`)로 시각화해 미완성 느낌 제거.
- **하단 Colab 랩 섹션**: 6건을 개별 평면 나열 대신 **3대 패턴(구조화 출력 / 배치·재개 / 멀티모달 분석)**으로 묶어 차별점 명확화.

### 4-4. `/work/dashboard` — 인라인 아키텍처 다이어그램 추가 (`U19`)
- `Architecture` 섹션에 깔끔한 4노드 수평/반응형 플로우 다이어그램 배치:
  `[Apify 게시물 수집]` → `[FastAPI app.py · 참여율/중앙값 계산]` → `[SQLite store.py · accounts / ai_saved 분리]` ↔ `[Gemini gemini.py · 브랜드 문체 지침]`

### 4-5. `/work/slot-machine` — 데모 명확화 + `api/topic.js` G1~G5 하네스 코드 공개 (`U20, C2`)
- 체험 위젯 상단에 **`[브라우저 미리보기 · 예시 주제 8개]`** 배지 명시.
- 위젯 아래에 **“실제 배포 앱의 핵심: 생성기 vs 심사관 5대 탈락 게이트 (`api/topic.js`)”** 섹션을 신설해 `DRAFT 80 → BATCH 50` 구조와 `G1 수요 ~ G5 비진부` 원문 핵심을 코드/카드로 공개.

### 4-6. `/notes` — 거대 숫자+블롭 → 직관적 AX 현장 노트 목록 (`U18, C9`)
- 호버 전까지 주제가 안 보이는 숫자 UI를 **번호(`01~05`) + 카테고리 태그 + 노트 제목 + 1줄 핵심 요약**이 바로 읽히는 에디토리얼 리스트로 개편.
- `Note 2`에서 삭제된 `텍스트 스크램블` 문구 제거.
- `Note 1~5`에 실제 코드/테스트 증거(`G1~G5 하네스`, `crop.test.mjs 1만 회 퍼즈 테스트`, `matong-ledger SE3 커밋`) 연결.

### 4-7. `/resume` — `sticky` 섹션 목차 + 인쇄 제어 (`U16, U17`)
- 상단 7개 섹션 바로가기 목차를 `sticky top-14 z-30 backdrop-blur-md`로 고정해 긴 이력서 어디서든 1클릭 점프 가능.
- 각 프로젝트·활동·강점 블록에 `print-avoid-break` 클래스 부여.

---

## 5. 문체 리라이팅 Before → After 예시

| 영역 | Before (현재 AI 보고서체/소극적 어조) | After (구체적 장면·선택 이유 중심) |
|---|---|---|
| **메인 부제** | `Builds AI tools and explains the workflow · Dankook Ad & PR` | `기획의 문제를 작동하는 AI 도구로 만들고, 비전공자와 함께 풀어냅니다 · 단국대 광고홍보` |
| **마통 가계부** | *(미수록)* | `민감한 마이너스통장 기록을 외부 서버에 남기지 않기 위해 기기 전용 PWA로 만들었습니다. 아이폰 SE3(375×667)에서 입력 시트가 넘치는 문제와 고정비 합산 누락 버그를 실사용 중 잡아내 수정했습니다.` |
| **인스턴트 프레임** | *(미수록)* | `AI가 작성한 이미지 크롭 수학 코드를 눈대중으로 믿지 않고, 10,000회 무작위 경계값 퍼즈 테스트(crop.test.mjs)로 좌표 오차가 없음을 직접 검증했습니다.` |
| **슬롯머신** | `비전공자가 2시간 안에 시도할 수 있는 범위와 입력·산출물이 드러나도록 생성 지침을 작성해 배포했습니다.` | `프롬프트 안에 '생성기'와 '심사관' 인격을 분리하고, G1(수요)~G5(비진부) 5개 탈락 게이트를 통과한 주제만 50개씩 사전 캐싱해 대기 시간 0초로 뽑아줍니다.` |
| **Colab 설명** | `수치 지표와 시각 프레임을 함께 기획 입력으로 연결하는 구조를 시험했습니다.` | `YouTube 반응 지표와 yt-dlp·OpenCV로 뽑은 영상 프레임을 하나의 입력으로 묶어, 감에 의존하던 숏츠 스토리보드 초안을 데이터 근거와 함께 생성합니다.` |

---

## 6. 구현 후 검증 체크리스트 (로컬 전용)
1. `npm run typecheck` — TypeScript 오류 0건
2. `npm run build` 및 `GITHUB_PAGES=true npm run build` — 정적 내보내기 포함 전 경로 빌드 성공
3. 로컬 서버(`http://localhost:3001`) 전 경로 HTTP 200 확인 + 이미지(`/assets/slot-machine-og.jpg` 등) 200 확인
4. 다크/라이트 모드(`T` 키) 대비 및 형광 제거 확인, 모바일(`375px`) 상단 헤더 겹침 없음 확인, `/resume` 인쇄 미리보기 페이지 나눔 확인
5. **라이브 GitHub Pages 배포 및 `git` 명령은 사용자 확인 전 절대 실행하지 않음**
