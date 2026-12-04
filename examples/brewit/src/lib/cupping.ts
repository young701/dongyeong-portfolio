import type { CuppingEntry, CuppingSession } from "./types";
import { createClient as createServerClient } from "./supabase/server";
import { dbReady } from "./recipes";

type Row = Record<string, unknown>;

function sessionFromRow(r: Row): CuppingSession {
  return {
    id: String(r.id),
    hostId: String(r.host_id),
    name: String(r.name),
    date: (r.date as string) ?? null,
    place: (r.place as string) ?? null,
    samples: (r.samples as string[]) ?? [],
    openSubmit: Boolean(r.open_submit),
    createdAt: String(r.created_at),
  };
}

export function entryFromRow(r: Row): CuppingEntry {
  return {
    id: String(r.id),
    sessionId: String(r.session_id),
    userId: (r.user_id as string) ?? null,
    who: String(r.who),
    rows: (r.rows as CuppingEntry["rows"]) ?? [],
    createdAt: String(r.created_at),
  };
}

export async function getSession(
  id: string,
): Promise<{ session: CuppingSession; entries: CuppingEntry[] } | null> {
  if (!dbReady()) return null;
  const sb = await createServerClient();
  const [{ data: s }, { data: e }] = await Promise.all([
    sb.from("cupping_sessions").select("*").eq("id", id).maybeSingle(),
    sb.from("cupping_entries").select("*").eq("session_id", id).order("created_at"),
  ]);
  if (!s) return null;
  return { session: sessionFromRow(s), entries: (e ?? []).map(entryFromRow) };
}

export async function listMySessions(): Promise<CuppingSession[]> {
  if (!dbReady()) return [];
  const sb = await createServerClient();
  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return [];
  const { data } = await sb
    .from("cupping_sessions")
    .select("*")
    .eq("host_id", auth.user.id)
    .order("created_at", { ascending: false });
  return (data ?? []).map(sessionFromRow);
}

