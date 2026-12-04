import type { Recipe } from "./types";
import { METHODS } from "./types";
import { isBean, type Bean } from "./beans";
import { isSafeHttpUrlOrNull } from "./safe-url";
import {
  createPersonalRecipe,
  mergeSavedRecipes,
  removeSavedRecipe,
  type LocalProfile,
  type RecipeDraft,
} from "./personal-recipes";

export const BROWSER_STORAGE_KEYS = {
  profile: "brewit.profile.v1",
  savedRecipes: "brewit.saved-recipes.v1",
  beans: "brewit.beans.v1",
  ownedRecipes: "brewit.owned-recipes.v1",
} as const;

/** Same-document counterpart to the browser's cross-tab `storage` event. */
export const BREWIT_STORAGE_EVENT = "brewit:storage";
export type BrewitStorageEventDetail = {
  key: (typeof BROWSER_STORAGE_KEYS)[keyof typeof BROWSER_STORAGE_KEYS];
};

type StorageLike = Pick<Storage, "getItem" | "setItem">;

const ROASTS = ["라이트", "미디엄", "미디엄다크", "다크", "미지정"] as const;
const TASTE_AXES = ["산미", "단맛", "바디", "향", "밸런스"] as const;
const CVA_KEYS = ["fragrance", "aroma", "flavor", "aftertaste", "acidity", "sweetness", "mouthfeel", "overall"] as const;

function isStringOrNull(value: unknown): value is string | null {
  return typeof value === "string" || value === null;
}

function isTaste(value: unknown) {
  if (value === null) return true;
  if (!value || typeof value !== "object") return false;
  const taste = value as Record<string, unknown>;
  return TASTE_AXES.every((key) => typeof taste[key] === "number" && Number.isInteger(taste[key]) && taste[key] >= 1 && taste[key] <= 5);
}

function isCupping(value: unknown) {
  if (value === null) return true;
  if (!value || typeof value !== "object") return false;
  const cupping = value as Record<string, unknown>;
  return CVA_KEYS.every((key) => typeof cupping[key] === "number" && Number.isInteger(cupping[key]) && cupping[key] >= 1 && cupping[key] <= 9)
    && typeof cupping.nonUniform === "number" && Number.isInteger(cupping.nonUniform) && cupping.nonUniform >= 0 && cupping.nonUniform <= 5
    && typeof cupping.defective === "number" && Number.isInteger(cupping.defective) && cupping.defective >= 0 && cupping.defective <= 5;
}

export function isRecipe(value: unknown): value is Recipe {
  if (!value || typeof value !== "object") return false;
  const recipe = value as Record<string, unknown>;
  return typeof recipe.id === "string"
    && typeof recipe.title === "string"
    && typeof recipe.author === "string"
    && isStringOrNull(recipe.bean)
    && isStringOrNull(recipe.roaster)
    && typeof recipe.roast === "string" && ROASTS.includes(recipe.roast as (typeof ROASTS)[number])
    && typeof recipe.method === "string" && METHODS.includes(recipe.method as (typeof METHODS)[number])
    && typeof recipe.dose === "number" && Number.isFinite(recipe.dose)
    && typeof recipe.water === "number" && Number.isFinite(recipe.water)
    && typeof recipe.temp === "number" && Number.isFinite(recipe.temp)
    && isStringOrNull(recipe.grind)
    && (recipe.grindUm === null || (typeof recipe.grindUm === "number" && Number.isFinite(recipe.grindUm)))
    && (recipe.grindUmKind === null || recipe.grindUmKind === "stated" || recipe.grindUmKind === "converted" || recipe.grindUmKind === "estimated")
    && (recipe.tds === null || (typeof recipe.tds === "number" && Number.isFinite(recipe.tds)))
    && isTaste(recipe.taste)
    && isCupping(recipe.cupping)
    && Array.isArray(recipe.descriptors) && recipe.descriptors.every((item) => typeof item === "string")
    && typeof recipe.desc === "string"
    && Array.isArray(recipe.steps)
    && recipe.steps.every((step) => step && typeof step === "object"
      && typeof (step as Record<string, unknown>).time === "string"
      && typeof (step as Record<string, unknown>).water === "string"
      && typeof (step as Record<string, unknown>).desc === "string"
      && (step.kind === undefined || ["pour", "wait", "drain"].includes(step.kind))
      && (step.durationSeconds === undefined || (Number.isFinite(step.durationSeconds) && step.durationSeconds > 0 && step.durationSeconds <= 3600)))
    // href로 렌더되므로 문자열인 것만으로는 부족하다 — 스킴을 제한한다
    && isStringOrNull(recipe.sourceUrl) && isSafeHttpUrlOrNull(recipe.sourceUrl)
    && isStringOrNull(recipe.userId)
    && typeof recipe.createdAt === "string"
    && typeof recipe.likes === "number" && Number.isFinite(recipe.likes)
    && typeof recipe.saves === "number" && Number.isFinite(recipe.saves);
}

function isLocalProfile(value: unknown): value is LocalProfile {
  if (!value || typeof value !== "object") return false;
  const profile = value as Record<string, unknown>;
  return typeof profile.name === "string" && typeof profile.bio === "string" && typeof profile.updatedAt === "string"
    // 장비는 나중에 추가된 필드다 — 없어도 유효한 프로필이다
    && (profile.grinderId === undefined || typeof profile.grinderId === "string")
    && (profile.methods === undefined
      || (Array.isArray(profile.methods)
        && profile.methods.every((m) => typeof m === "string" && METHODS.includes(m as (typeof METHODS)[number]))));
}

function browserStorage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(storage: StorageLike | null, key: string, fallback: T, validate: (value: unknown) => value is T): T {
  if (!storage) return fallback;
  try {
    const value = storage.getItem(key);
    if (!value) return fallback;
    const parsed: unknown = JSON.parse(value);
    return validate(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function notify(key: BrewitStorageEventDetail["key"]) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<BrewitStorageEventDetail>(BREWIT_STORAGE_EVENT, { detail: { key } }),
  );
}

function write<T>(storage: StorageLike | null, key: BrewitStorageEventDetail["key"], value: T) {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    notify(key);
    return true;
  } catch {
    return false;
  }
}

export function getSavedRecipes(): Recipe[] {
  return read<Recipe[]>(browserStorage(), BROWSER_STORAGE_KEYS.savedRecipes, [], (value): value is Recipe[] =>
    Array.isArray(value) && value.every(isRecipe),
  );
}

export function saveRecipe(recipe: Recipe): boolean {
  const storage = browserStorage();
  // Read immediately before writing and merge by ID. This preserves bookmarks made by
  // another tab between a prior render and this interaction whenever its write is visible.
  const latest = getSavedRecipes();
  return write(storage, BROWSER_STORAGE_KEYS.savedRecipes, mergeSavedRecipes(latest, recipe));
}

export function unsaveRecipe(id: string): boolean {
  const storage = browserStorage();
  const latest = getSavedRecipes();
  // Copy legacy local originals before removing a bookmark. Abort on quota errors.
  const original = latest.find((recipe) => recipe.id === id && recipe.id.startsWith("local-"));
  if (original && !saveOwnedRecipe(getOwnedRecipes().find((recipe) => recipe.id === id) ?? original)) return false;
  return write(storage, BROWSER_STORAGE_KEYS.savedRecipes, removeSavedRecipe(latest, id));
}

export function getOwnedRecipes(): Recipe[] {
  const owned = read<Recipe[]>(browserStorage(), BROWSER_STORAGE_KEYS.ownedRecipes, [], (value): value is Recipe[] => Array.isArray(value) && value.every(isRecipe));
  // Non-destructive migration: keep the old list intact, prefer edited originals.
  const legacy = getSavedRecipes().filter((recipe) => recipe.id.startsWith("local-"));
  return [...new Map([...legacy, ...owned].map((recipe) => [recipe.id, recipe])).values()];
}

export function saveOwnedRecipe(recipe: Recipe): boolean {
  const current = getOwnedRecipes();
  return write(browserStorage(), BROWSER_STORAGE_KEYS.ownedRecipes, [recipe, ...current.filter((item) => item.id !== recipe.id)]);
}

export function deleteOwnedRecipe(id: string): boolean {
  const recipe = getOwnedRecipes().find((item) => item.id === id);
  if (!recipe) return true;
  // Preserve the original if clearing the legacy bookmark fails.
  if (!unsaveRecipe(id)) return false;
  return write(browserStorage(), BROWSER_STORAGE_KEYS.ownedRecipes, getOwnedRecipes().filter((item) => item.id !== id));
}

export function createAndSaveRecipe(draft: RecipeDraft): Recipe | null {
  const recipe = createPersonalRecipe(draft);
  return saveOwnedRecipe(recipe) ? recipe : null;
}

export function getProfile(): LocalProfile {
  return read<LocalProfile>(browserStorage(), BROWSER_STORAGE_KEYS.profile, { name: "", bio: "", updatedAt: "" }, isLocalProfile);
}

export function saveProfile(patch: Partial<Pick<LocalProfile, "name" | "bio" | "grinderId" | "methods">>): boolean {
  // 부분 저장을 허용한다. 이름만 저장할 때 장비가 지워지면 안 된다.
  const current = getProfile();
  return write(browserStorage(), BROWSER_STORAGE_KEYS.profile, {
    ...current,
    ...patch,
    name: (patch.name ?? current.name).trim(),
    bio: (patch.bio ?? current.bio).trim(),
    updatedAt: new Date().toISOString(),
  });
}

/* ===== 원두 기록 ===== */

function isBeanList(value: unknown): value is Bean[] {
  return Array.isArray(value) && value.every(isBean);
}

export function getBeans(): Bean[] {
  return read<Bean[]>(browserStorage(), BROWSER_STORAGE_KEYS.beans, [], isBeanList);
}

export function addBean(bean: Bean): boolean {
  const storage = browserStorage();
  // 쓰기 직전에 다시 읽어 다른 탭의 기록을 잃지 않는다
  const latest = read<Bean[]>(storage, BROWSER_STORAGE_KEYS.beans, [], isBeanList);
  return write(storage, BROWSER_STORAGE_KEYS.beans, [bean, ...latest.filter((b) => b.id !== bean.id)]);
}

export function removeBean(id: string): boolean {
  const storage = browserStorage();
  const latest = read<Bean[]>(storage, BROWSER_STORAGE_KEYS.beans, [], isBeanList);
  return write(storage, BROWSER_STORAGE_KEYS.beans, latest.filter((b) => b.id !== id));
}
