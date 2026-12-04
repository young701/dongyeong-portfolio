"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createLocalCuppingSession } from "@/lib/cupping-local";
import { createClient } from "@/lib/supabase/client";

const fieldClass =
  "mt-2 min-h-[52px] w-full rounded-[16px] border border-hair bg-g10 px-4 py-3 text-[15px] text-ink outline-none placeholder:text-faint focus:border-accent";

export function CuppingNewForm({ remoteMode = false }: { remoteMode?: boolean }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [place, setPlace] = useState("");
  const [samples, setSamples] = useState(["A", "B", "C"]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function setSample(index: number, value: string) {
    setSamples((current) => current.map((sample, itemIndex) => (itemIndex === index ? value : sample)));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanSamples = samples.map((sample) => sample.trim()).filter(Boolean);
    if (!cleanName || !cleanSamples.length || new Set(cleanSamples.map((sample) => sample.toLocaleLowerCase())).size !== cleanSamples.length) {
      setError("세션 이름과 중복되지 않는 샘플 이름을 하나 이상 입력해 주세요.");
      return;
    }
    setSubmitting(true);
    setError("");

    // A configured project does not imply the visitor has signed in. Anonymous visitors
    // retain the no-account flow instead of seeing a button that cannot complete.
    if (remoteMode) {
      const sb = createClient();
      const { data: auth, error: authError } = await sb.auth.getUser();
      if (!authError && auth.user) {
        const { data, error: insertError } = await sb
          .from("cupping_sessions")
          .insert({
            host_id: auth.user.id,
            name: cleanName,
            date: date || null,
            place: place.trim() || null,
            samples: cleanSamples,
            open_submit: true,
          })
          .select("id")
          .single();
        if (!insertError && data?.id) {
          router.push(`/cupping/${data.id}`);
          return;
        }
        setError("원격 커핑을 열지 못했어요. 연결 상태와 계정 권한을 확인해 주세요.");
        setSubmitting(false);
        return;
      }
    }

    const session = createLocalCuppingSession({ name: cleanName, date, place, samples: cleanSamples });
    if (!session) {
      setError("이 기기에서 커핑을 시작하지 못했어요. 브라우저 저장 공간을 확인해 주세요.");
      setSubmitting(false);
      return;
    }
    router.push(`/cupping/${session.id}`);
  }

  return (
    <form onSubmit={submit} className="px-[var(--pad)] pt-5 pb-8">
      <p className="mb-7 rounded-[18px] border border-hair bg-g10 px-4 py-3.5 text-[12px] leading-[1.6] text-mute">
        {remoteMode
          ? "로그인한 계정에서는 링크로 공유할 수 있는 원격 커핑을 엽니다. 로그인하지 않았다면 이 기기에서 바로 진행할 수 있어요."
          : "로그인 없이 이 기기에서 바로 진행할 수 있어요. 점수와 결과는 이 브라우저에 저장됩니다."}
      </p>
      <label className="block text-[13px] font-semibold text-body">
        커핑 이름
        <input className={fieldClass} value={name} onChange={(event) => { setName(event.target.value); setError(""); }} placeholder="예: 9월 에티오피아 테이블" maxLength={80} required />
      </label>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <label className="block text-[13px] font-semibold text-body">
          날짜
          <input className={fieldClass} type="date" value={date} onChange={(event) => setDate(event.target.value)} />
        </label>
        <label className="block text-[13px] font-semibold text-body">
          장소
          <input className={fieldClass} value={place} onChange={(event) => setPlace(event.target.value)} placeholder="선택" maxLength={80} />
        </label>
      </div>
      <fieldset className="mt-7 rounded-[22px] border border-hair bg-g10 p-4">
        <legend className="text-[13px] font-semibold text-body">샘플 이름</legend>
        <p className="mt-1 text-[12px] leading-[1.5] text-mute">블라인드 커핑이라면 A, B, C처럼 표기해 주세요.</p>
        <div className="mt-3 space-y-2.5">
          {samples.map((sample, index) => (
            <div key={`${index}-${samples.length}`} className="flex items-center gap-2">
              <label className="sr-only" htmlFor={`sample-${index}`}>샘플 {index + 1}</label>
              <input id={`sample-${index}`} className={`${fieldClass} mt-0 flex-1 bg-bg`} value={sample} onChange={(event) => { setSample(index, event.target.value); setError(""); }} placeholder={`샘플 ${index + 1}`} maxLength={40} required />
              {samples.length > 1 && (
                <button type="button" className="pressable min-h-11 rounded-full px-3 text-[12px] font-semibold text-mute hover:bg-g20" onClick={() => setSamples((current) => current.filter((_, itemIndex) => itemIndex !== index))}>
                  삭제
                </button>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="pressable mt-3 min-h-11 rounded-full bg-accent-soft px-4 text-[12px] font-bold text-accent" onClick={() => setSamples((current) => [...current, String.fromCharCode(65 + current.length)])}>
          + 샘플 추가
        </button>
      </fieldset>
      {error && <p className="mt-4 text-[13px] text-red-700" role="alert">{error}</p>}
      <button type="submit" disabled={submitting} className="pressable mt-7 min-h-[54px] w-full rounded-full bg-accent px-5 text-[14px] font-bold text-on-accent active:bg-accent-press disabled:cursor-wait disabled:opacity-60">
        {submitting ? "커핑을 여는 중…" : "커핑 시작하기"}
      </button>
    </form>
  );
}
