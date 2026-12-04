export const METHODS = [
  "V60",
  "칼리타",
  "멜리타",
  "클레버",
  "케맥스",
  "에어로프레스",
  "오리가미",
] as const;
type Method = (typeof METHODS)[number];

export const ROASTS = ["라이트", "미디엄", "미디엄다크", "다크", "미지정"] as const;
type Roast = (typeof ROASTS)[number];

export const TASTE_AXES = ["산미", "단맛", "바디", "향", "밸런스"] as const;
type TasteAxis = (typeof TASTE_AXES)[number];
/** 5축 간단 노트. 각 1~5 */
export type Taste = Record<TasteAxis, number>;

/** SCA CVA Affective Assessment 8섹션. 각 1~9 */
export const CVA_SECTIONS = [
  ["fragrance", "프래그런스"],
  ["aroma", "아로마"],
  ["flavor", "플레이버"],
  ["aftertaste", "애프터테이스트"],
  ["acidity", "산미"],
  ["sweetness", "단맛"],
  ["mouthfeel", "마우스필"],
  ["overall", "총평"],
] as const;
export type CvaKey = (typeof CVA_SECTIONS)[number][0];
export type Cva = Record<CvaKey, number> & {
  nonUniform: number;
  defective: number;
};

export type Step = {
  time: string;
  water: string;
  desc: string;
  kind?: "pour" | "wait" | "drain";
  durationSeconds?: number;
};

/** 분쇄도 µm의 출처. 원문 표기 > 클릭 환산 > 표현에서 추정 순으로 믿을 만하다. */
export type GrindKind = "stated" | "converted" | "estimated";

export type Recipe = {
  id: string;
  title: string;
  author: string;
  bean: string | null;
  roaster: string | null;
  roast: Roast;
  method: Method;
  dose: number;
  water: number;
  temp: number;
  grind: string | null;
  grindUm: number | null;
  grindUmKind: GrindKind | null;
  tds: number | null;
  /** null = 미평가. 지어내지 않는다. */
  taste: Taste | null;
  cupping: Cva | null;
  descriptors: string[];
  desc: string;
  steps: Step[];
  sourceUrl: string | null;
  userId: string | null;
  createdAt: string;
  /** 집계 컬럼 — 서버가 관리한다 */
  likes: number;
  saves: number;
  /** 현재 사용자 기준. 로그인 전에는 false */
  liked?: boolean;
  saved?: boolean;
};

export type CuppingSession = {
  id: string;
  hostId: string;
  name: string;
  date: string | null;
  place: string | null;
  /** 블라인드면 A·B·C 같은 코드만 */
  samples: string[];
  /** 링크만 있으면 누구나 제출 가능한지 */
  openSubmit: boolean;
  createdAt: string;
};

export type CuppingEntry = {
  id: string;
  sessionId: string;
  userId: string | null;
  who: string;
  rows: { cva: Cva; notes: string }[];
  createdAt: string;
};

export type SampleStat = {
  label: string;
  index: number;
  n: number;
  mean: number | null;
  sd: number;
  min: number | null;
  max: number | null;
  secAvg: Record<CvaKey, number | null>;
  /** [표현, 그 표현을 쓴 사람 수] — 많은 순 */
  notes: [string, number][];
};
