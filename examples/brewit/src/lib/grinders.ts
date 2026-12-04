/**
 * 그라인더 분쇄도 환산 — 마이크론(µm)을 공통 단위로 삼는다.
 *   내 설정 = 기준 입자(µm) / (설정 1단위당 µm)      ※ Ode·엔코는 시작 오프셋이 있다
 *
 * ⚠️ 원뿔형 버의 "클릭당 µm"은 본질적으로 근사치다. 버 마모·정렬·원두 밀도에 따라
 *    같은 모델끼리도 결과가 다르다. 실제로 시드에서 원문이 마이크론과 코만단테 클릭을
 *    둘 다 적은 6건을 대조했더니 5건이 170~240µm 어긋났다.
 *    그래서 원문에 그라인더 설정이 있으면 원문 값을 우선하라고 화면에 안내한다.
 */
// ponytail: 클릭당 µm 고정(선형 근사), 실측 분포가 생기면 구간별 곡선으로

type Grinder = {
  id: string;
  name: string;
  /** 설정 1단위당 µm */
  um: number;
  /** 최대 설정값 */
  max: number;
  unit: string;
  /** 최소 설정에서의 µm (0이 아닌 그라인더) */
  base?: number;
  /** 조절 최소 단위. 기본 1 */
  step?: number;
  /** 제조사가 밝힌 최대 분쇄 입자 — 넘어서면 그 그라인더로는 불가능 */
  umMax?: number;
};

export const GRINDERS: Grinder[] = [
  { id: "comandante", name: "코만단테 C40", um: 30, max: 50, unit: "클릭" },
  { id: "k-plus", name: "1Zpresso K-Plus", um: 22, max: 60, unit: "클릭", umMax: 1330 },
  { id: "k-ultra", name: "1Zpresso K-Ultra", um: 20, max: 38, unit: "클릭", umMax: 760 },
  { id: "jx-pro", name: "1Zpresso JX-Pro", um: 12.5, max: 100, unit: "클릭" },
  { id: "j-max", name: "1Zpresso J-Max", um: 8.8, max: 100, unit: "클릭", umMax: 880 },
  { id: "k6", name: "KINGrinder K6", um: 16, max: 90, unit: "클릭" },
  { id: "s3", name: "타임모어 체스트넛 S3", um: 15, max: 90, unit: "클릭" },
  { id: "c2", name: "타임모어 체스트넛 C2", um: 32, max: 40, unit: "클릭" },
  { id: "c3", name: "타임모어 체스트넛 C3", um: 83, max: 20, unit: "클릭" },
  { id: "c3esp", name: "타임모어 C3 ESP", um: 23, max: 50, unit: "클릭" },
  { id: "ode2", name: "펠로우 Ode Gen 2", um: 88, max: 11, unit: "다이얼", base: 275, step: 0.25, umMax: 1160 },
  { id: "encore", name: "바라짜 엔코", um: 36, max: 40, unit: "단계", base: 150, umMax: 1554 },
];

type Conversion =
  | { ok: true; value: number; unit: string; text: string }
  | { ok: false; reason: "범위 밖"; unit: string; text: string };

/** 기준 입자(µm)를 특정 그라인더 설정값으로 환산 */
export function convert(um: number, g: Grinder): Conversion {
  if (g.umMax != null && um > g.umMax) {
    return { ok: false, reason: "범위 밖", unit: g.unit, text: "범위 밖" };
  }
  const step = g.step ?? 1;
  const raw = (um - (g.base ?? 0)) / g.um;
  const snapped = Math.round(raw / step) * step;
  const clamped = Math.min(g.max, Math.max(step, snapped));
  if (snapped < step || snapped > g.max) {
    return { ok: false, reason: "범위 밖", unit: g.unit, text: "범위 밖" };
  }
  // 0.25 단위 그라인더는 소수를 남기고, 클릭 그라인더는 정수로
  const value = step < 1 ? Math.round(clamped * 100) / 100 : Math.round(clamped);
  return { ok: true, value, unit: g.unit, text: `${value}` };
}

/** 오차를 감안해 범위로 보여준다 — 단일 값은 실제보다 정확해 보인다 */
export function convertRange(um: number, g: Grinder, tolerance = 0.08): Conversion {
  const lo = convert(um * (1 - tolerance), g);
  const hi = convert(um * (1 + tolerance), g);
  if (!lo.ok || !hi.ok) return convert(um, g);
  if (lo.value === hi.value) return lo;
  return { ok: true, value: lo.value, unit: g.unit, text: `${lo.value}–${hi.value}` };
}

/**
 * 추출 수율(%) — 음료량은 물량에서 원두 흡수분을 뺀 추정치를 쓴다.
 * 흡수율은 대략 원두 1g당 2g.
 */
const ABSORPTION_PER_GRAM = 2;

export function extractionYield(dose: number, water: number, tds: number): number | null {
  if (!(dose > 0) || !(water > 0) || !(tds > 0)) return null;
  const beverage = water - dose * ABSORPTION_PER_GRAM;
  if (beverage <= 0) return null;
  return Math.round(((tds * beverage) / dose) * 100) / 100;
}
