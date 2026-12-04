import seed from "./seed.json";
import type { Recipe } from "./types";
import { createClient } from "./supabase/server";

/**
 * Supabase 키가 아직 없으면 번들된 시드로 동작한다.
 * 키를 채우면 같은 함수가 DB를 읽는다 — 화면 코드는 바뀌지 않는다.
 */
export const dbReady = () => false;

const SEED = seed as unknown as Recipe[];

/* DB 컬럼(snake_case) → 앱 타입(camelCase) */
type Row = Record<string, unknown>;
export function recipeFromRow(r: Row): Recipe {
  return {
    id: String(r.id),
    title: String(r.title),
    author: String(r.author),
    bean: (r.bean as string) ?? null,
    roaster: (r.roaster as string) ?? null,
    roast: r.roast as Recipe["roast"],
    method: r.method as Recipe["method"],
    dose: Number(r.dose),
    water: Number(r.water),
    temp: Number(r.temp),
    grind: (r.grind as string) ?? null,
    grindUm: r.grind_um == null ? null : Number(r.grind_um),
    grindUmKind: (r.grind_um_kind as Recipe["grindUmKind"]) ?? null,
    tds: r.tds == null ? null : Number(r.tds),
    taste: (r.taste as Recipe["taste"]) ?? null,
    cupping: (r.cupping as Recipe["cupping"]) ?? null,
    descriptors: (r.descriptors as string[]) ?? [],
    desc: String(r.description ?? ""),
    steps: (r.steps as Recipe["steps"]) ?? [],
    sourceUrl: (r.source_url as string) ?? null,
    userId: (r.user_id as string) ?? null,
    createdAt: String(r.created_at),
    likes: Number(r.likes ?? 0),
    saves: Number(r.saves ?? 0),
  };
}

export async function listRecipes(opts: { method?: string; q?: string } = {}): Promise<Recipe[]> {
  if (!dbReady()) {
    let list = SEED;
    if (opts.method && opts.method !== "전체") list = list.filter((r) => r.method === opts.method);
    if (opts.q) {
      const q = opts.q.toLowerCase();
      list = list.filter((r) =>
        [r.title, r.bean, r.roaster, r.author].some((v) => v?.toLowerCase().includes(q)),
      );
    }
    return list;
  }

  const sb = await createClient();
  let query = sb.from("recipes").select("*").order("created_at", { ascending: false }).limit(100);
  if (opts.method && opts.method !== "전체") query = query.eq("method", opts.method);
  if (opts.q) {
    const like = `%${opts.q}%`;
    query = query.or(
      `title.ilike.${like},bean.ilike.${like},roaster.ilike.${like},author.ilike.${like}`,
    );
  }
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(recipeFromRow);
}

export async function getRecipe(id: string): Promise<Recipe | null> {
  if (!dbReady()) return SEED.find((r) => r.id === id) ?? null;
  const sb = await createClient();
  const { data, error } = await sb.from("recipes").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? recipeFromRow(data) : null;
}

export const ratio = (r: Pick<Recipe, "dose" | "water">) =>
  r.dose > 0 ? `1:${(r.water / r.dose).toFixed(1)}` : "—";
