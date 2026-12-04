/**
 * 원두 봉투 기록.
 *
 * 스캔 결과는 **제안**이지 사실이 아니다. OCR은 틀린다 — 특히 곡면·반사·작은 글씨에서.
 * 그래서 저장 전에 사용자가 확인해야 하고, 확인하지 않은 값은 저장되지 않는다.
 * (CreateRecipeForm의 유튜브 출처 확인과 같은 규칙)
 */

export type Bean = {
  id: string;
  name: string;
  roaster: string | null;
  origin: string | null;
  farm: string | null;
  variety: string | null;
  process: string | null;
  roastLevel: string | null;
  /** YYYY-MM-DD. 읽지 못했으면 null — 추측하지 않는다. */
  roastedOn: string | null;
  notes: string[];
  createdAt: string;
};

/** 스캔이 돌려주는 것. 전부 비어 있을 수 있다. */
export type BeanScan = Omit<Bean, "id" | "createdAt">;

export const EMPTY_SCAN: BeanScan = {
  name: "",
  roaster: null,
  origin: null,
  farm: null,
  variety: null,
  process: null,
  roastLevel: null,
  roastedOn: null,
  notes: [],
};

const trimOrNull = (v: unknown, max = 60): string | null => {
  const s = typeof v === "string" ? v.trim() : "";
  return s ? s.slice(0, max) : null;
};

/**
 * 봉투의 날짜 표기는 제각각이다.
 *   2026.09.01 · 2026-09-01 · 2026/9/1 · 26.09.01 · 260901 · 2026년 9월 1일
 * 읽어낼 수 없으면 null을 돌려준다. 억지로 만들지 않는다.
 */
export function normalizeRoastDate(raw: unknown, today = new Date()): string | null {
  if (typeof raw !== "string") return null;
  const s = raw.replace(/[년월]/g, ".").replace(/일/g, "").trim();

  let y: number, m: number, d: number;
  const sep = s.match(/(\d{2,4})\s*[.\-/]\s*(\d{1,2})\s*[.\-/]\s*(\d{1,2})/);
  const packed = s.match(/\b(\d{6}|\d{8})\b/);

  if (sep) {
    [y, m, d] = [Number(sep[1]), Number(sep[2]), Number(sep[3])];
  } else if (packed) {
    const p = packed[1];
    if (p.length === 8) [y, m, d] = [Number(p.slice(0, 4)), Number(p.slice(4, 6)), Number(p.slice(6))];
    else [y, m, d] = [Number(p.slice(0, 2)), Number(p.slice(2, 4)), Number(p.slice(4))];
  } else {
    return null;
  }

  if (y < 100) y += 2000; // 260901 → 2026
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;

  const date = new Date(Date.UTC(y, m - 1, d));
  // 2026-02-31 같은 값은 Date가 조용히 넘겨버린다 — 되돌려 확인한다
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;

  // 미래이거나 5년보다 오래된 로스팅일은 오독으로 본다
  const ms = date.getTime() - Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  if (ms > 0 || ms < -5 * 365 * 24 * 3600 * 1000) return null;

  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** 로스팅 후 며칠. 원두는 이 숫자로 마시는 시점을 잡는다. */
export function daysSinceRoast(roastedOn: string | null, today = new Date()): number | null {
  if (!roastedOn) return null;
  const [y, m, d] = roastedOn.split("-").map(Number);
  if (!y || !m || !d) return null;
  const diff =
    Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()) - Date.UTC(y, m - 1, d);
  return Math.floor(diff / (24 * 3600 * 1000));
}

/** 모델이 뭘 돌려주든 우리 모양으로 좁힌다. 신뢰 경계다. */
export function normalizeScan(value: unknown, today = new Date()): BeanScan {
  const v = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    name: trimOrNull(v.name, 80) ?? "",
    roaster: trimOrNull(v.roaster),
    origin: trimOrNull(v.origin),
    farm: trimOrNull(v.farm),
    variety: trimOrNull(v.variety),
    process: trimOrNull(v.process, 40),
    roastLevel: trimOrNull(v.roastLevel, 20),
    roastedOn: normalizeRoastDate(v.roastedOn, today),
    notes: Array.isArray(v.notes)
      ? v.notes.map((n) => trimOrNull(n, 30)).filter((n): n is string => Boolean(n)).slice(0, 8)
      : [],
  };
}

export function createBean(scan: BeanScan, now = new Date()): Bean {
  return {
    ...scan,
    name: scan.name.trim() || scan.roaster?.trim() || "이름 없는 원두",
    id: `bean-${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now.toISOString(),
  };
}

export function isBean(value: unknown): value is Bean {
  if (!value || typeof value !== "object") return false;
  const b = value as Record<string, unknown>;
  const strOrNull = (x: unknown) => x === null || typeof x === "string";
  return typeof b.id === "string"
    && typeof b.name === "string"
    && strOrNull(b.roaster) && strOrNull(b.origin) && strOrNull(b.farm)
    && strOrNull(b.variety) && strOrNull(b.process) && strOrNull(b.roastLevel)
    && strOrNull(b.roastedOn)
    && Array.isArray(b.notes) && b.notes.every((n) => typeof n === "string")
    && typeof b.createdAt === "string";
}

/** 화면에 한 줄로 요약할 때 */
export function beanSummary(b: Bean): string {
  return [b.origin, b.variety, b.process].filter(Boolean).join(" · ");
}
