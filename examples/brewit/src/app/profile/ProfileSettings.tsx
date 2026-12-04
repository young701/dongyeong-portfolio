"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProfile, saveProfile } from "@/lib/browser-storage";
import { GRINDERS } from "@/lib/grinders";
import { METHODS, type Recipe } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";

type Account = { id: string; email: string };

export function ProfileSettings({ cloudEnabled }: { cloudEnabled: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [grinderId, setGrinderId] = useState("");
  const [methods, setMethods] = useState<Recipe["method"][]>([]);
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // localStorage belongs to the client: read it after hydration, not during server rendering.
    const frame = window.requestAnimationFrame(() => {
      const profile = getProfile();
      setName(profile.name);
      setBio(profile.bio);
      setGrinderId(profile.grinderId ?? "");
      setMethods(profile.methods ?? []);
      setReady(true);
    });
    if (cloudEnabled) {
      const supabase = createClient();
      void supabase.auth.getUser().then(async ({ data }) => {
        if (!data.user) return;
        setAccount({ id: data.user.id, email: data.user.email ?? "이메일 계정" });
        const { data: remote } = await supabase
          .from("profiles")
          .select("handle,bio")
          .eq("id", data.user.id)
          .maybeSingle();
        if (remote?.handle) setName(remote.handle);
        if (remote?.bio) setBio(remote.bio);
      });
    }
    return () => window.cancelAnimationFrame(frame);
  }, [cloudEnabled]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const localSaved = saveProfile({ name, bio, grinderId, methods });
    if (!localSaved) {
      setMessage("브라우저 저장 공간을 확인해 주세요.");
      setPending(false);
      return;
    }
    if (account && cloudEnabled) {
      const { error } = await createClient().from("profiles").upsert({
        id: account.id,
        handle: name.trim().slice(0, 20) || "coffee-lover",
        bio: bio.trim().slice(0, 120) || null,
      });
      setMessage(error ? "이 기기에는 저장했지만 계정 동기화에 실패했습니다." : "프로필을 계정과 이 기기에 저장했어요.");
    } else {
      setMessage("프로필을 이 기기에 저장했어요.");
    }
    setPending(false);
  }

  async function signOut() {
    if (!cloudEnabled) return;
    await createClient().auth.signOut();
    setAccount(null);
    setMessage("로그아웃했습니다. 이 기기의 기록은 그대로 남아 있어요.");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="px-[var(--pad)] pt-2">
      <div className="mb-6 flex items-center gap-4">
        <span className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-g10 text-[28px] font-bold text-accent" aria-hidden="true">
          {(name || account?.email || "B").slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="m-0 truncate text-[20px] font-bold tracking-[-.3px] text-ink">{name || "나의 브루 프로필"}</p>
          <p className="mt-1 text-[12px] text-mute">{account ? "Brewit에 동기화됨" : "이 기기에 저장 중"}</p>
        </div>
      </div>
      <section className="rounded-[20px] bg-g10 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="m-0 text-[15px] font-semibold text-ink">{account ? account.email : "계정 연결"}</p>
            <p className="mt-1.5 text-[13px] leading-[1.6] text-body">
              {account ? "계정에 저장한 Star와 레시피 사본을 다른 기기에서도 볼 수 있습니다. 이 기기의 초안과 추출 기록은 별도로 보관됩니다." : cloudEnabled ? "로그인한 뒤 새 레시피를 계정에 저장할 수 있어요. 기존 기기 기록은 자동 업로드되지 않습니다." : "계정 서비스를 준비 중입니다. 레시피와 추출 기록은 이 기기에 저장할 수 있어요."}
            </p>
          </div>
          {account ? (
            <button type="button" onClick={() => void signOut()} className="shrink-0 min-h-11 rounded-full bg-bg px-4 text-[12px] font-semibold text-mute">로그아웃</button>
          ) : (
            <Link href="/login?next=/profile" className="flex min-h-11 shrink-0 items-center rounded-full bg-accent px-4 text-[12px] font-bold text-on-accent no-underline">
              {cloudEnabled ? "로그인" : "연결 안내"}
            </Link>
          )}
        </div>
      </section>
      <Link href="/beans" className="mt-8 flex items-center justify-between gap-4 rounded-[20px] bg-g10 p-4 no-underline">
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-ink">원두 기록</span>
          <span className="mt-1 block text-[13px] leading-[1.5] text-body">봉투를 찍으면 읽어서 채워드려요</span>
        </span>
        <span className="shrink-0 text-[12px] font-bold text-accent">열기 ↗</span>
      </Link>

      <h2 className="mt-8 mb-1 text-[18px] font-bold tracking-[-.2px] text-ink">내 장비</h2>
      <p className="mb-4 text-[13px] leading-[1.6] text-mute">
        그라인더를 고르면 레시피의 분쇄도를 내 클릭 수로 바꿔 보여줍니다.
      </p>
      <label className="block text-[13px] font-semibold text-body">
        그라인더
        <select
          className="mt-2 w-full rounded-[14px] border border-hair bg-g10 px-4 py-3.5 text-[15px] text-ink outline-none focus:border-accent"
          value={grinderId}
          onChange={(event) => { setGrinderId(event.target.value); setMessage(""); }}
          disabled={!ready}
        >
          <option value="">고르지 않음</option>
          {GRINDERS.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </label>
      <fieldset className="mt-5 border-0 p-0">
        <legend className="p-0 text-[13px] font-semibold text-body">가지고 있는 추출 기구</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {METHODS.map((m) => {
            const on = methods.includes(m);
            return (
              <button
                key={m}
                type="button"
                aria-pressed={on}
                disabled={!ready}
                onClick={() => {
                  setMethods((current) => (on ? current.filter((x) => x !== m) : [...current, m]));
                  setMessage("");
                }}
                className={`pressable min-h-11 rounded-full px-4 text-[13px] font-semibold ${
                  on ? "bg-accent text-on-accent" : "bg-g10 text-body"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>
      </fieldset>

      <h2 className="mt-8 mb-4 text-[18px] font-bold tracking-[-.2px] text-ink">프로필 정보</h2>
      <label className="block text-[13px] font-semibold text-body">
        표시 이름
        <input className="mt-2 w-full rounded-[14px] border border-hair bg-g10 px-4 py-3.5 text-[15px] text-ink outline-none focus:border-accent" value={name} onChange={(event) => { setName(event.target.value); setMessage(""); }} placeholder="커피를 좋아하는 나" maxLength={20} disabled={!ready} />
      </label>
      <label className="mt-5 block text-[13px] font-semibold text-body">
        한 줄 소개
        <textarea className="mt-2 min-h-28 w-full resize-y rounded-[14px] border border-hair bg-g10 px-4 py-3.5 text-[15px] text-ink outline-none focus:border-accent" value={bio} onChange={(event) => { setBio(event.target.value); setMessage(""); }} placeholder="좋아하는 커피와 추출 취향을 적어보세요." maxLength={120} disabled={!ready} />
      </label>
      {message && <p className="mt-4 text-[13px] font-semibold text-accent" role="status">{message}</p>}
      <button type="submit" disabled={!ready || pending} className="pressable mt-6 w-full rounded-full bg-accent px-4 py-4 text-[15px] font-bold text-on-accent disabled:opacity-50">{pending ? "저장 중…" : "프로필 저장"}</button>
    </form>
  );
}
