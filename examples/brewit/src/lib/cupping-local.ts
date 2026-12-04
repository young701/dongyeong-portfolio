import { clampInt } from "./cva";
import { CVA_SECTIONS } from "./types";
import type { CuppingEntry, CuppingSession, Cva } from "./types";

const STORAGE_KEY = "brewit.cupping.v1";
const CHANGE_EVENT = "brewit:cupping:changed";

type StoredCupping = { sessions: CuppingSession[]; entries: CuppingEntry[] };
type StorageLike = Pick<Storage, "getItem" | "setItem">;

function storage(): StorageLike | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function empty(): StoredCupping {
  return { sessions: [], entries: [] };
}

function isStringOrNull(value: unknown): value is string | null {
  return typeof value === "string" || value === null;
}

function isCva(value: unknown): value is Cva {
  if (!value || typeof value !== "object") return false;
  const cva = value as Record<string, unknown>;
  return CVA_SECTIONS.every(([key]) => typeof cva[key] === "number" && Number.isInteger(cva[key]) && cva[key] >= 1 && cva[key] <= 9)
    && typeof cva.nonUniform === "number" && Number.isInteger(cva.nonUniform) && cva.nonUniform >= 0 && cva.nonUniform <= 5
    && typeof cva.defective === "number" && Number.isInteger(cva.defective) && cva.defective >= 0 && cva.defective <= 5;
}

function isSession(value: unknown): value is CuppingSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Record<string, unknown>;
  return typeof session.id === "string"
    && typeof session.hostId === "string"
    && typeof session.name === "string"
    && isStringOrNull(session.date)
    && isStringOrNull(session.place)
    && Array.isArray(session.samples) && session.samples.length > 0 && session.samples.length <= 12
    && session.samples.every((sample) => typeof sample === "string" && sample.trim().length > 0 && sample.length <= 40)
    && new Set(session.samples.map((sample) => sample.toLocaleLowerCase())).size === session.samples.length
    && typeof session.openSubmit === "boolean"
    && typeof session.createdAt === "string";
}

function isEntry(value: unknown): value is CuppingEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return typeof entry.id === "string"
    && typeof entry.sessionId === "string"
    && isStringOrNull(entry.userId)
    && typeof entry.who === "string"
    && Array.isArray(entry.rows)
    && entry.rows.every((row) => row && typeof row === "object"
      && isCva((row as Record<string, unknown>).cva)
      && typeof (row as Record<string, unknown>).notes === "string")
    && typeof entry.createdAt === "string";
}

function read(): StoredCupping {
  const target = storage();
  if (!target) return empty();
  try {
    const raw = target.getItem(STORAGE_KEY);
    if (!raw) return empty();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return empty();
    const value = parsed as Record<string, unknown>;
    if (!Array.isArray(value.sessions) || !Array.isArray(value.entries)) return empty();
    return {
      sessions: value.sessions.filter(isSession),
    entries: value.entries.filter(isEntry),
    };
  } catch {
    return empty();
  }
}

function write(value: StoredCupping): boolean {
  const target = storage();
  if (!target) return false;
  try {
    // localStorage has no transactional writes. Re-read immediately before persisting so a
    // session or entry written by another tab since our earlier read is retained by id.
    // ponytail: id 합집합이라 삭제를 저장할 수 없다. 세션·제출 삭제 기능이 생기면
    //           이 함수로 하지 말고 교체 쓰기 경로를 따로 두거나 tombstone을 남길 것.
    const latest = read();
    const mergeById = <T extends { id: string }>(older: T[], newer: T[]) => {
      const merged = new Map(older.map((item) => [item.id, item]));
      newer.forEach((item) => merged.set(item.id, item));
      return [...merged.values()];
    };
    target.setItem(STORAGE_KEY, JSON.stringify({
      sessions: mergeById(latest.sessions, value.sessions),
      entries: mergeById(latest.entries, value.entries),
    }));
    window.dispatchEvent(new Event(CHANGE_EVENT));
    return true;
  } catch {
    return false;
  }
}

function id(prefix: string) {
  const suffix = typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${suffix}`;
}

function clean(value: string, limit: number) {
  return value.trim().slice(0, limit);
}

function normaliseCva(value: Cva): Cva {
  return {
    ...(Object.fromEntries(
      CVA_SECTIONS.map(([key]) => [key, clampInt(value[key], 1, 9, 6)]),
    ) as Pick<Cva, (typeof CVA_SECTIONS)[number][0]>),
    nonUniform: clampInt(value.nonUniform, 0, 5, 0),
    defective: clampInt(value.defective, 0, 5, 0),
  };
}

type LocalCuppingDraft = {
  name: string;
  date?: string;
  place?: string;
  samples: string[];
};

export function listLocalCuppingSessions(): CuppingSession[] {
  return [...read().sessions].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getLocalCuppingSession(
  sessionId: string,
): { session: CuppingSession; entries: CuppingEntry[] } | null {
  const value = read();
  const session = value.sessions.find((item) => item.id === sessionId);
  if (!session) return null;
  return {
    session,
    entries: value.entries
      .filter((entry) => entry.sessionId === sessionId && entry.rows.length === session.samples.length)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
  };
}

export function createLocalCuppingSession(draft: LocalCuppingDraft): CuppingSession | null {
  const name = clean(draft.name, 80);
  const samples = draft.samples.map((sample) => clean(sample, 40)).filter(Boolean);
  if (!name || !samples.length || new Set(samples.map((sample) => sample.toLocaleLowerCase())).size !== samples.length) {
    return null;
  }

  const now = new Date().toISOString();
  const session: CuppingSession = {
    id: id("local-cupping"),
    hostId: "local-browser",
    name,
    date: clean(draft.date ?? "", 20) || null,
    place: clean(draft.place ?? "", 80) || null,
    samples,
    openSubmit: true,
    createdAt: now,
  };
  const value = read();
  return write({ ...value, sessions: [...value.sessions, session] }) ? session : null;
}

export function addLocalCuppingEntry(input: Omit<CuppingEntry, "id" | "userId" | "createdAt">): CuppingEntry | null {
  const who = clean(input.who, 40);
  const value = read();
  const session = value.sessions.find((item) => item.id === input.sessionId);
  if (!session || !who || input.rows.length !== session.samples.length || !input.rows.every((row) => isCva(row.cva))) return null;

  const entry: CuppingEntry = {
    id: id("local-cupping-entry"),
    sessionId: session.id,
    userId: null,
    who,
    rows: input.rows.map((row) => ({
      cva: normaliseCva(row.cva),
      notes: clean(row.notes, 240),
    })),
    createdAt: new Date().toISOString(),
  };
  return write({ ...value, entries: [...value.entries, entry] }) ? entry : null;
}

/** Same-browser changes and other open tabs both refresh the client view. */
export function subscribeLocalCupping(listener: () => void) {
  if (typeof window === "undefined") return () => undefined;
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}
