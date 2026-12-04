import { CVA_SECTIONS, type Cva } from "./types";
export type ScoreRow = { cva: Cva; notes: string };
export function blankRows(count: number): ScoreRow[] {
  return Array.from({ length: count }, () => ({ cva: { ...Object.fromEntries(CVA_SECTIONS.map(([key]) => [key, 0])), nonUniform: 0, defective: 0 } as Cva, notes: "" }));
}
export function scoreComplete(cva: Cva): boolean {
  return CVA_SECTIONS.every(([key]) => Number.isInteger(cva[key]) && cva[key] >= 1 && cva[key] <= 9);
}
export function validScoreDraft(value: unknown, count: number): value is { who: string; rows: ScoreRow[] } {
  if (!value || typeof value !== "object") return false;
  const draft = value as { who: string; rows: ScoreRow[] };
  return typeof draft.who === "string" && Array.isArray(draft.rows) && draft.rows.length === count && draft.rows.every((row) => row && typeof row.notes === "string" && row.cva && CVA_SECTIONS.every(([key]) => Number.isInteger(row.cva[key]) && row.cva[key] >= 0 && row.cva[key] <= 9) && [row.cva.nonUniform,row.cva.defective].every((n) => Number.isInteger(n) && n>=0 && n<=5));
}
