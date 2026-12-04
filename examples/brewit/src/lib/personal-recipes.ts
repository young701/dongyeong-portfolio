import type { Recipe, Step } from "./types";
import { formatBrewClock, parseClockMarks } from "./brew-timeline";
import { safeHttpUrl } from "./safe-url";

export type RecipeDraft = {
  title: string;
  author?: string;
  method: Recipe["method"];
  bean?: string;
  roaster?: string;
  roast: Recipe["roast"];
  dose: number;
  water: number;
  temp: number;
  grind?: string;
  bloomWater?: number;
  totalTime?: string;
  desc?: string;
  sourceUrl?: string;
  steps?: Step[];
};

export type LocalProfile = {
  name: string;
  bio: string;
  updatedAt: string;
  /** 내 그라인더. GRINDERS의 id, 고르지 않았으면 빈 문자열. */
  grinderId?: string;
  /** 내가 가진 추출 기구. */
  methods?: Recipe["method"][];
};

const LOCAL_RECIPE_PREFIX = "local-";

const clean = (value: string | undefined) => value?.trim() || null;


export function createPersonalRecipe(draft: RecipeDraft, now = new Date()): Recipe {
  const createdAt = now.toISOString();
  const bloomWater = Math.min(draft.water, Math.max(0, draft.bloomWater ?? Math.round(draft.dose * 2)));
  const requestedTime = draft.totalTime?.trim() || "2:30";
  const totalSeconds = Math.max(20, parseClockMarks(requestedTime).at(-1) ?? 150);
  const totalTime = formatBrewClock(totalSeconds);
  const bloomSeconds = Math.min(40, Math.max(10, Math.floor(totalSeconds / 3)));

  return {
    id: `${LOCAL_RECIPE_PREFIX}${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title: draft.title.trim(),
    author: clean(draft.author) ?? "나",
    bean: clean(draft.bean),
    roaster: clean(draft.roaster),
    roast: draft.roast,
    method: draft.method,
    dose: draft.dose,
    water: draft.water,
    temp: draft.temp,
    grind: clean(draft.grind),
    grindUm: null,
    grindUmKind: null,
    tds: null,
    taste: null,
    cupping: null,
    descriptors: [],
    desc: draft.desc?.trim() || "내가 기록한 레시피",
    steps: draft.steps?.length ? draft.steps : [
      { time: "0:00", water: `${bloomWater}g`, desc: "뜸 들이기" },
      {
        time: `${formatBrewClock(bloomSeconds)}-${totalTime}`,
        water: `${draft.water}g`,
        desc: "목표 물량까지 천천히 부어 추출을 마칩니다.",
      },
    ],
    sourceUrl: safeHttpUrl(draft.sourceUrl),
    userId: "local",
    createdAt,
    likes: 0,
    saves: 1,
    saved: true,
  };
}

/** Keeps a bookmark list deterministic even when a recipe is saved twice. */
export function mergeSavedRecipes(recipes: Recipe[], recipe: Recipe): Recipe[] {
  // Local storage may contain an old duplicate (or another tab's earlier value).
  // Canonicalise by id before prepending the latest saved version.
  const byId = new Map(recipes.map((item) => [item.id, item]));
  byId.set(recipe.id, { ...recipe, saved: true });
  return [
    byId.get(recipe.id)!,
    ...Array.from(byId.values()).filter((item) => item.id !== recipe.id),
  ];
}

export function removeSavedRecipe(recipes: Recipe[], id: string): Recipe[] {
  return recipes.filter((recipe) => recipe.id !== id);
}

export function recipeTitle(draft: Pick<RecipeDraft, "method" | "bean" | "title">) {
  return draft.title.trim() || [draft.bean?.trim(), draft.method].filter(Boolean).join(" · ") || "나의 레시피";
}
