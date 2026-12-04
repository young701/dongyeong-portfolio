# GitHub 레포 기반 포트폴리오 문제점 보완 방안 (메모리)

- **분석 대상**: GitHub 계정 `young701` 및 `ai-study-media` 소속 실제 레포지토리 전체
- **연결 문서**: [SITE_TEXT_EXPORT.md](./SITE_TEXT_EXPORT.md) · [CONTENT_REVIEW.md](./CONTENT_REVIEW.md)
- **핵심 결론**: 현재 포트폴리오의 가장 큰 약점 4가지(**이미지 부족 / 트러블슈팅 부재 / Colab 과제 비중 과다 / 추상적 설명**)는 이미 보유 중인 **GitHub Pages 라이브 배포 앱들과 커밋 로그·에셋**으로 즉시 보완할 수 있음.

---

## 1. 발굴한 GitHub 레포 자산 목록

| 레포지토리 | 성격 / 라이브 URL | 확보 가능한 콘텐츠·시각 자산 | 포트폴리오 보완 포인트 |
|---|---|---|---|
| **`young701/matong-ledger`** | 마통 탈출 가계부 PWA (기기에만 저장되는 홈 화면 앱)<br>`https://young701.github.io/matong-ledger/` | `manifest.webmanifest`, `icon-512.png`, 라이브 PWA 화면 캡처, 실제 버그·UX 개선 커밋 3건 | **생활 밀착형 AX 앱 추가** + 실제 트러블슈팅 사례(SE3 `375×667` 대응, 마통 잔액 합산 버그 수정, 로컬 저장 백업 UX) |
| **`young701/instant-frame`** | 인스턴트 프레임 (즉석사진 프레임·크롭 웹 앱)<br>`https://young701.github.io/instant-frame/` | `assets/`(프레임 4종·테이프·벽면 `webp` 6장), `crop.test.mjs`(단위 테스트), 라이브 화면 | **시각 완성도 높은 프론트엔드 사례** + 크롭 로직 단위 테스트 작성 경험 증명 |
| **`young701/dms-script-reader`** | 디지털미디어와 수용자 발표 대본 리더<br>`https://young701.github.io/dms-script-reader/` | 라이브 대본 리더(슬라이드 점프, 핵심 문장 강조, 연습 키워드 토글, 인쇄용 `@media print`, `v01→v11` 개선 기록) | **전공(미디어·수용자) + AI 웹 도구 결합**의 가장 설득력 있는 학업 활용 사례 |
| **`young701/skb-final-script-2026`** | SKB 발표 대본 아이패드 리더 (`index`, `rehearsal`, `script-15m`)<br>`https://young701.github.io/skb-final-script-2026/` | 15분 발표·리허설 전용 버전 분리 구조, 슬라이드 흐름 개선 커밋 | 실전 발표 현장(아이패드)에 맞춰 도구를 직접 만들어 쓰는 실행력 증명 |
| **`ai-study-media/slot-machine`** | Gemini 해커톤 슬롯머신 (`vercel.app` 배포)<br>`https://slot-machine-smoky-three.vercel.app` | **`og.jpg`(76KB), `og-source.png`(1MB)**, `bg-dark.jpg`, `bg-light.jpg`, `api/topic.js` | 슬롯머신 카드·상세 페이지의 **부족한 전체 화면 이미지 즉시 해결** |

---

## 2. 기존 문제점별 보완 매핑

### 문제 1: “트러블슈팅(막힘 → 해결)이 없어 기능 나열에 그친다”
- **보완 방안**: GitHub 커밋 로그에 남아 있는 **실제 수정 기록**을 프로젝트 상세의 ‘문제 해결 과정’ 문단으로 옮김.
  1. **`matong-ledger` (마통 탈출 가계부)**
     - *막힘*: ① 아이폰 SE3(`375×667`) 작은 화면에서 입력 시트가 넘침, ② 고정비·정기 수입이 마통 잔액에 누락됨, ③ 서버 없이 로컬 저장만 쓰다 보니 사용자가 데이터 유실을 불안해함.
     - *해결*: SE3 뷰포트 기준 레이아웃 재조정, 지출·수입·고정비·정기 수입 통합 합산 로직 수정, 첫 화면에 저장 위치 안내와 원클릭 백업 붙여넣기 버튼 추가.
  2. **`instant-frame` (인스턴트 프레임)**
     - *막힘*: 다양한 프레임 비율(Classic/Mini/Square/Wide)에 맞춰 이미지를 자를 때 크롭 좌표 오차 발생 가능 + 벽면/프레임 톤 밸런스 어색함.
     - *해결*: `crop.test.mjs` 단위 테스트로 크롭 계산 검증, 벽면·프레임 명도 반복 튜닝.
  3. **`dms-script-reader` & `skb-final-script-2026` (발표 대본·리허설 리더)**
     - *막힘*: PDF나 문서로 발표 대본을 보면 아이패드에서 슬라이드별 이동과 핵심 문장 파악, 시간 조절이 불편함.
     - *해결*: 슬라이드 번호 네비게이션, 핵심 문장 강조, 접이식 연습 키워드, 인쇄용 레이아웃(`@media print`), 15분 리허설 분기 버전을 직접 제작해 `v01→v11`까지 현장 피드백 반영.

### 문제 2: “이미지가 12건 중 3건뿐이라 시각적으로 휑하다”
- **보완 방안**:
  - **즉시 가져오기**: `ai-study-media/slot-machine`의 `og.jpg`를 `public/assets/slot-machine-og.jpg`로 복사해 슬롯머신 대표 이미지로 적용.
  - **라이브 화면 캡처 추가**: `matong-ledger`, `instant-frame`, `dms-script-reader` 3개 모두 GitHub Pages에 이미 살아 있으므로, 바로 캡처해 `public/assets/`에 추가하면 **실제 작동 화면 이미지가 3건 → 7건 이상**으로 늘어남.
  - **직접 체험 링크 연결**: Work 카드에 GitHub Pages 라이브 URL을 달아 심사자가 클릭 한 번으로 실제 앱을 써볼 수 있게 구성.

### 문제 3: “Colab 수업 과제 6건이 비슷한 패턴으로 너무 많은 비중을 차지한다”
- **보완 방안**:
  - Work 메인 목록 상단을 **실제 라이브 배포 앱 & 개인 제작 도구**(매거진 대시보드, 3D 서평, 마통 탈출 가계부 PWA, 인스턴트 프레임, 발표 대본 리더, Brewit 앱, 해커톤 슬롯머신) 중심으로 재편.
  - Colab 6건은 대표 2~3건만 상세 유지하고 나머지는 하단 아카이브/묶음으로 정리해 **“과제 제출자”가 아니라 “문제를 만나면 바로 도구를 만들어 배포하는 AX 메이커”** 인상을 강화.

### 문제 4: “AI 보고서체 문체와 7곳 중복 설명”
- **보완 방안**:
  - `매거진 대시보드` 하나에 과도하게 몰려 있던 설명(7곳 중복)을 덜어내고, `matong-ledger`·`instant-frame`·`dms-script-reader`의 구체적 제작 배경과 커밋 기반 수정 사례로 분산.
  - 추상적 표현(`작업 흐름을 구현했습니다`) 대신 **구체적 기기·수치·기능**(`아이폰 SE3 375×667 대응`, `crop.test.mjs 단위 테스트`, `아이패드 리허설용 v01→v11 개선`)으로 서술해 사람 목소리와 현장감을 살림.

---

## 3. 다음 적용 시 바로 실행할 작업 목록
1. `ai-study-media/slot-machine`에서 `og.jpg` 추출 → `dongyeong-portfolio/public/assets/` 반영
2. `matong-ledger`, `instant-frame`, `dms-script-reader`를 `src/data/dongyeong.ts`에 신규 프로젝트·Craft 항목(라이브 URL + 커밋 기반 트러블슈팅)으로 추가
3. `SITE_TEXT_EXPORT.md` / `CONTENT_REVIEW.md` 기준 중복 문장 제거, `Note 2` 사실 오류(`텍스트 스크램블`) 수정, 문체 리라이팅
4. (선택) 라이브 앱 3종 화면 캡처 이미지 추가 후 로컬 미리보기 최종 검수
