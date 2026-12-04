import { CVA_SECTIONS } from "./types";
import type { Cva, CvaKey, CuppingEntry, SampleStat, Taste } from "./types";

/**
 * SCA-104 Affective Assessment 환산식.
 *   점수 = 0.65625 × Σ(8섹션) + 52.75 − 감점      (0.25 단위 반올림)
 * 검산: 8×1 → 58점, 8×9 → 100점
 */
// ponytail: 감점 상수는 관례값 추정, SCA-104 원문을 구하면 대조해 교정
const CVA_DEDUCT_NONUNIFORM = 2; // 비균일 컵 1개당
const CVA_DEDUCT_DEFECTIVE = 4; // 결점 컵 1개당

export const clampInt = (v: unknown, lo: number, hi: number, d: number): number => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};

export const DEF_CVA: Cva = {
  ...(Object.fromEntries(CVA_SECTIONS.map(([k]) => [k, 6])) as Record<CvaKey, number>),
  nonUniform: 0,
  defective: 0,
};

export function cvaScore(c: Cva | null | undefined): number | null {
  if (!c) return null;
  const sum = CVA_SECTIONS.reduce((a, [k]) => a + (Number(c[k]) || 0), 0);
  const raw =
    0.65625 * sum +
    52.75 -
    (Number(c.nonUniform) || 0) * CVA_DEDUCT_NONUNIFORM -
    (Number(c.defective) || 0) * CVA_DEDUCT_DEFECTIVE;
  return Math.round(Math.max(0, raw) * 4) / 4;
}

/** CVA를 입력했으면 오각형은 자동 환산한다 — 같은 걸 두 번 쓰게 하지 않는다 */
export function tasteFromCva(c: Cva): Taste {
  const to5 = (v: number) => clampInt(((v - 1) / 8) * 4 + 1, 1, 5, 3);
  return {
    산미: to5(c.acidity),
    단맛: to5(c.sweetness),
    바디: to5(c.mouthfeel),
    향: to5((c.fragrance + c.aroma) / 2),
    밸런스: to5(c.overall),
  };
}


/**
 * 커핑 집계 — 종이로 하면 오래 걸리는 부분.
 * 표준편차를 함께 내는 이유: 평균만 보면 "다 같이 85점"과 "70·100으로 갈림"이 구별되지 않는다.
 */
export function cupStats(samples: string[], entries: CuppingEntry[]): SampleStat[] {
  return samples.map((label, index) => {
    const scores: number[] = [];
    const sec: Record<string, number[]> = Object.fromEntries(
      CVA_SECTIONS.map(([k]) => [k, [] as number[]]),
    );
    const notes: string[] = [];

    for (const e of entries) {
      const row = e.rows[index];
      if (!row) continue;
      const sc = cvaScore(row.cva);
      if (sc == null) continue;
      scores.push(sc);
      for (const [k] of CVA_SECTIONS) sec[k].push(Number(row.cva[k]) || 0);
      if (row.notes) notes.push(row.notes.trim());
    }

    const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
    const mean = avg(scores);
    const sd =
      scores.length > 1 && mean != null
        ? Math.sqrt(scores.reduce((a, v) => a + (v - mean) ** 2, 0) / (scores.length - 1))
        : 0;

    // 같은 표현을 몇 명이 썼는지 — 커핑에서 실제로 보고 싶은 값
    const tally = new Map<string, number>();
    for (const n of notes) {
      for (const w of n.split(/[,·/]+/).map((x) => x.trim()).filter(Boolean)) {
        tally.set(w, (tally.get(w) ?? 0) + 1);
      }
    }

    return {
      label,
      index,
      n: scores.length,
      mean,
      sd,
      min: scores.length ? Math.min(...scores) : null,
      max: scores.length ? Math.max(...scores) : null,
      secAvg: Object.fromEntries(
        CVA_SECTIONS.map(([k]) => [k, avg(sec[k])]),
      ) as Record<CvaKey, number | null>,
      notes: [...tally.entries()].sort((a, b) => b[1] - a[1]),
    };
  });
}

/** 이 값을 넘으면 참가자 의견이 갈린 것으로 본다 */
export const SD_SPLIT = 2;
