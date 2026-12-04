"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const fieldClass = "mt-2 w-full rounded-[14px] border border-hair bg-g10 px-4 py-3.5 text-ink outline-none focus:border-accent";

export function LoginForm({ configured, nextPath }: { configured: boolean; nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!configured) return;
    setPending(true);
    setMessage("");
    const supabase = createClient();
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password, options: { data: { name: email.split("@")[0] } } });
    if (result.error) {
      setMessage(result.error.message);
      setPending(false);
      return;
    }
    if (mode === "signup" && !result.data.session) {
      setMessage("확인 메일을 보냈습니다. 메일의 링크를 연 뒤 로그인해 주세요.");
      setPending(false);
      return;
    }
    router.push(nextPath);
    router.refresh();
  }

  async function signInWithGoogle() {
    if (!configured) return;
    setPending(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
    const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
    if (error) {
      setMessage(error.message);
      setPending(false);
    }
  }

  if (!configured) {
    return (
      <div className="rounded-[20px] bg-g10 p-5 text-[13px] leading-[1.7] text-body">
        <p className="m-0 font-semibold text-ink">계정 서비스를 준비 중이에요.</p>
        <p className="mt-2">지금은 로그인 없이 이 기기에 레시피와 추출 기록을 남길 수 있습니다.</p>
        <details className="mt-4 border-t border-hair pt-3">
          <summary className="cursor-pointer font-semibold text-accent">개발 설정 보기</summary>
          <p className="mt-2 text-[12px] text-mute">
            <code className="break-all text-body">.env.local</code>에 <code className="break-all text-body">NEXT_PUBLIC_SUPABASE_URL</code>과 <code className="break-all text-body">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>를 입력하세요.
          </p>
        </details>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <div className="mb-6 grid grid-cols-2 rounded-full bg-g10 p-1" aria-label="로그인 모드">
        {(["login", "signup"] as const).map((item) => (
          <button key={item} type="button" onClick={() => { setMode(item); setMessage(""); }} className={`min-h-11 rounded-full px-4 text-[13px] font-semibold transition-colors ${mode === item ? "bg-bg text-ink shadow-sm" : "text-mute"}`}>
            {item === "login" ? "로그인" : "가입"}
          </button>
        ))}
      </div>
      <label className="block text-[13px] font-semibold text-body">이메일<input className={fieldClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required /></label>
      <label className="mt-5 block text-[13px] font-semibold text-body">비밀번호<input className={fieldClass} type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} required /></label>
      {message && <p className="mt-4 text-[13px] leading-[1.6] text-mute" role="status">{message}</p>}
      <button disabled={pending} className="pressable mt-6 w-full rounded-full bg-accent px-4 py-4 text-[15px] font-bold text-on-accent disabled:opacity-60">{pending ? "확인 중…" : mode === "login" ? "로그인" : "계정 만들기"}</button>
      <div className="my-5 flex items-center gap-3 text-[11px] text-mute"><span className="h-px flex-1 bg-hair" /><span>또는</span><span className="h-px flex-1 bg-hair" /></div>
      <button type="button" disabled={pending} onClick={() => void signInWithGoogle()} className="pressable w-full rounded-full bg-g10 px-4 py-4 text-[14px] font-semibold text-body disabled:opacity-60">Google로 계속</button>
    </form>
  );
}
