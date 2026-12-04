import type { Recipe } from "./types";
import { isRecipe } from "./browser-storage";

/** beanId는 나중에 추가됐다 — 없는 기존 기록도 유효하다. */
export type BrewRecord = { id: string; recipe: Recipe; elapsedSeconds: number; note: string; finishedAt: string; beanId?: string };
const BREW_HISTORY_KEY = "brewit.brews.v1";

export function getBrewHistory(): BrewRecord[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(BREW_HISTORY_KEY) ?? "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is BrewRecord => item && typeof item.id === "string" && isRecipe(item.recipe) && Number.isFinite(item.elapsedSeconds) && item.elapsedSeconds >= 0 && typeof item.note === "string" && typeof item.finishedAt === "string" && (item.beanId === undefined || typeof item.beanId === "string"));
  } catch { return []; }
}

export function saveBrewRecord(record: BrewRecord): boolean {
  try {
    localStorage.setItem(BREW_HISTORY_KEY, JSON.stringify([record, ...getBrewHistory().filter((item) => item.id !== record.id)].slice(0, 100)));
    window.dispatchEvent(new Event("brewit:history"));
    return true;
  } catch { return false; }
}

export function elapsedAt(snapshot: { elapsedMs: number; running: boolean; savedAt: number }, now: number): number {
  return snapshot.elapsedMs + (snapshot.running ? Math.max(0, now - snapshot.savedAt) : 0);
}

export function phaseOffset(targetSeconds: number, actualElapsedMs: number): number {
  return targetSeconds * 1000 - actualElapsedMs;
}

/** 이 원두로 내린 기록만 — 최근 순 */
export function brewsForBean(beanId: string, history = getBrewHistory()): BrewRecord[] {
  return history.filter((item) => item.beanId === beanId);
}
