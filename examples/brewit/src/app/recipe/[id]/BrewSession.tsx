"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { buildBrewPlan, formatBrewClock, stepIndexAtElapsed } from "@/lib/brew-timeline";
import { elapsedAt, phaseOffset, saveBrewRecord } from "@/lib/brew-history";
import { getBeans } from "@/lib/browser-storage";
import { daysSinceRoast, type Bean } from "@/lib/beans";
import type { Recipe, Step } from "@/lib/types";
import styles from "./BrewSession.module.css";

type Props = { recipe: Recipe; title: string; method: string; dose: number; water: number; temp: number; steps: Step[] };
type Snapshot = { elapsedMs: number; offsetMs: number; running: boolean; savedAt: number; signature: string; durations: number[]; completed?: boolean; note?: string; recordId?: string };

function ControlIcon({ name }: { name: "previous" | "next" | "pause" | "play" | "close" }) {
  const paths = {
    previous: <><path d="m14.5 7-5 5 5 5" /><path d="M19 12H9.5" /></>,
    next: <><path d="m9.5 7 5 5-5 5" /><path d="M5 12h9.5" /></>,
    pause: <><path d="M9 8v8" /><path d="M15 8v8" /></>,
    play: <path d="m10 8 6 4-6 4Z" />,
    close: <><path d="m8 8 8 8" /><path d="m16 8-8 8" /></>,
  };
  return <svg viewBox="0 0 24 24" aria-hidden="true" className={styles.controlIcon}>{paths[name]}</svg>;
}

export function BrewSession({ recipe, title, method, dose, water, temp, steps }: Props) {
  const basePlan = useMemo(() => buildBrewPlan(steps, water, recipe.desc), [steps, water, recipe.desc]);
  const [durations, setDurations] = useState<number[] | null>(null);
  const preparedSteps = useMemo(() => {
    if (!durations || durations.length !== basePlan.length) return basePlan;
    let start = 0;
    return basePlan.map((step, index) => {
      const result = { ...step, startSeconds: start, durationSeconds: durations[index], estimated: false };
      start += durations[index];
      return result;
    });
  }, [basePlan, durations]);
  const expectedSeconds = preparedSteps.at(-1)!.startSeconds + preparedSteps.at(-1)!.durationSeconds;
  const estimated = preparedSteps.some((step) => step.estimated);
  const signature = JSON.stringify([steps, water, recipe.desc]);
  const storageKey = "brewit.active-brew." + recipe.id;
  const [active, setActive] = useState(false);
  const [running, setRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [offsetMs, setOffsetMs] = useState(0);
  const [ready, setReady] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [note, setNote] = useState("");
  const [beans, setBeans] = useState<Bean[]>([]);
  const [beanId, setBeanId] = useState("");
  const [message, setMessage] = useState("");
  const [sound, setSound] = useState(false);
  const [wakeStatus, setWakeStatus] = useState("");
  const accumulated = useRef(0);
  const started = useRef(0);
  const launchRef = useRef<HTMLButtonElement>(null);
  const sessionRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const previousIndex = useRef(0);
  const recordId = useRef("");
  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const phaseSeconds = Math.max(0, (elapsedMs + offsetMs) / 1000);
  const stepIndex = stepIndexAtElapsed(preparedSteps, phaseSeconds);
  const current = preparedSteps[stepIndex];
  const next = preparedSteps[stepIndex + 1];
  const nextIn = next ? Math.max(0, Math.ceil(next.startSeconds - phaseSeconds)) : null;
  const phaseRemaining = Math.max(0, Math.ceil(current.startSeconds + current.durationSeconds - phaseSeconds));
  const phaseProgress = Math.min(1, Math.max(0, (phaseSeconds - current.startSeconds) / current.durationSeconds));
  const circumference = 2 * Math.PI * 46;

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      try {
        const value: Snapshot = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (value && value.signature === signature && Number.isFinite(value.elapsedMs) && value.elapsedMs >= 0 && Number.isFinite(value.offsetMs) && Number.isFinite(value.savedAt) && typeof value.running === "boolean" && Array.isArray(value.durations) && value.durations.length === basePlan.length && value.durations.every((n) => Number.isFinite(n) && n > 0 && n <= 3600)) {
          const elapsed = elapsedAt(value, Date.now());
          accumulated.current = elapsed;
          setElapsedMs(elapsed);
          setOffsetMs(value.offsetMs);
          setDurations(value.durations);
          setCompleted(value.completed === true);
          if (typeof value.note === "string") setNote(value.note.slice(0, 500));
          if (typeof value.recordId === "string") recordId.current = value.recordId;
        }
      } catch { /* Private storage and malformed snapshots must not block brewing. */ }
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [storageKey, signature, basePlan.length]);

  useEffect(() => {
    if (!ready || (!active && elapsedMs === 0)) return;
    try {
      const snapshot: Snapshot = { elapsedMs, offsetMs, running, savedAt: Date.now(), signature, durations: preparedSteps.map((step) => step.durationSeconds), completed, note, recordId: recordId.current };
      localStorage.setItem(storageKey, JSON.stringify(snapshot));
    } catch { /* The timer remains usable without storage. */ }
  }, [elapsedMs, offsetMs, running, storageKey, signature, ready, completed, active, preparedSteps, note]);

  useEffect(() => {
    if (!running) return;
    const update = () => setElapsedMs(accumulated.current + Date.now() - started.current);
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (!active || !running || !("wakeLock" in navigator)) return;
    let disposed = false;
    let lock: WakeLockSentinel | undefined;
    async function requestLock() {
      if (document.visibilityState !== "visible") return;
      try {
        const acquired = await navigator.wakeLock.request("screen");
        if (disposed) { await acquired.release(); return; }
        lock = acquired;
        setWakeStatus("화면 켜짐 유지 중");
      } catch { setWakeStatus("화면 꺼짐 방지는 기기 설정을 확인해 주세요."); }
    }
    void requestLock();
    document.addEventListener("visibilitychange", requestLock);
    return () => { disposed = true; void lock?.release(); document.removeEventListener("visibilitychange", requestLock); };
  }, [active, running]);

  useEffect(() => {
    if (stepIndex !== previousIndex.current && running && sound && audioRef.current?.state === "running") {
      const context = audioRef.current;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.connect(gain); gain.connect(context.destination);
      gain.gain.setValueAtTime(0.08, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.2);
      oscillator.frequency.value = 660;
      oscillator.start(); oscillator.stop(context.currentTime + 0.2);
    }
    previousIndex.current = stepIndex;
  }, [stepIndex, running, sound]);
  useEffect(() => () => { void audioRef.current?.close(); }, []);

  const pause = useCallback(() => {
    if (running) {
      accumulated.current += Math.max(0, Date.now() - started.current);
      setElapsedMs(accumulated.current);
      setRunning(false);
    }
  }, [running]);
  const requestExit = useCallback(() => { pause(); setConfirmExit(true); }, [pause]);

  useEffect(() => {
    if (!active) return;
    const shell = document.querySelector<HTMLElement>("#app-shell");
    const oldOverflow = document.body.style.overflow;
    shell?.setAttribute("inert", "");
    document.body.style.overflow = "hidden";
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { requestExit(); return; }
      if (event.key !== "Tab") return;
      const focusable = [...(sessionRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input, textarea, select') ?? [])];
      const first = focusable[0], last = focusable.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", keydown);
    return () => { shell?.removeAttribute("inert"); document.body.style.overflow = oldOverflow; document.removeEventListener("keydown", keydown); };
  }, [active, requestExit]);
  useEffect(() => {
    if (active) sessionRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [active, completed, confirmExit]);

  function close() { setActive(false); setConfirmExit(false); requestAnimationFrame(() => launchRef.current?.focus()); }
  function start() {
    started.current = Date.now();
    setMessage(""); setActive(true); setRunning(!completed);
    if (!recordId.current) recordId.current = crypto.randomUUID();
  }
  function move(direction: number) {
    const index = Math.min(preparedSteps.length - 1, Math.max(0, stepIndex + direction));
    const actual = running ? accumulated.current + Date.now() - started.current : accumulated.current;
    setOffsetMs(phaseOffset(preparedSteps[index].startSeconds, actual));
  }
  function discard() {
    try { localStorage.removeItem(storageKey); } catch { /* optional persistence */ }
    accumulated.current = 0;
    recordId.current = "";
    setElapsedMs(0); setOffsetMs(0); setRunning(false); setCompleted(false); close();
  }
  function finish() {
    pause();
    setBeans(getBeans()); // 추출을 마친 시점의 목록을 읽는다
    setCompleted(true);
    setMessage("");
  }
  function saveResult() {
    if (!saveBrewRecord({ id: recordId.current, recipe, elapsedSeconds, note: note.trim(), finishedAt: new Date().toISOString(), ...(beanId ? { beanId } : {}) })) {
      setMessage("기록을 저장하지 못했어요. 메모를 복사한 뒤 저장 공간을 확인해 주세요."); return;
    }
    setNote(""); setBeanId(""); discard(); setMessage("추출 기록을 보관함에 저장했어요.");
  }
  function toggleSound() {
    if (!sound) {
      try { audioRef.current ??= new AudioContext(); void audioRef.current.resume(); }
      catch { setMessage("이 브라우저에서는 소리 알림을 지원하지 않습니다."); return; }
    }
    setSound(!sound);
  }

  return <>
    <section className={styles.launcher} aria-labelledby="guided-brew-title">
      <div><p className={styles.launcherEyebrow}>GUIDED BREW</p><h2 id="guided-brew-title" className={styles.launcherTitle}>한 잔 내려볼까요?</h2>
        <p className={styles.launcherMeta}>{preparedSteps.length}단계 · {estimated ? "일부 시간 추정" : "단계 합계"} {formatBrewClock(expectedSeconds)} · 배수 완료는 직접 확인</p>
      </div>
      <button ref={launchRef} disabled={!ready} type="button" className={styles.launchButton} onClick={start}>{completed ? "완료 기록 이어쓰기" : elapsedMs > 0 ? "추출 이어하기" : estimated ? "설정 시간으로 시작" : "추출 시작"}<ControlIcon name="next" /></button>
    </section>
    <details className="mb-5 text-[13px] text-body">
      <summary className="min-h-11 cursor-pointer py-3">{estimated ? "추정 시간이 있어요 · 확인하고 조정하기" : "단계 시간 조정"}</summary>
      <p className="text-mute">각 단계의 지속 시간입니다. 배수 완료는 커피의 흐름을 보고 직접 확인하세요.</p>
      <div className="grid grid-cols-2 gap-3">{preparedSteps.map((step, index) => <label key={index}>{index + 1}. {step.kind === "pour" ? "붓기" : step.kind === "wait" ? "대기" : "배수"} (초)
        <input aria-label={`${index + 1}단계 지속 시간`} className="field mt-1" type="number" min="1" max="3600" disabled={elapsedMs > 0} value={step.durationSeconds} onChange={(event) => {
          const value = Number(event.target.value);
          if (value > 0 && value <= 3600) setDurations(preparedSteps.map((item, i) => i === index ? value : item.durationSeconds));
        }} /></label>)}</div>
    </details>
    {message && <p role="status" className="text-[13px] text-accent">{message}</p>}
    {active && createPortal(<div ref={sessionRef} className={styles.session} role="dialog" aria-modal="true" aria-labelledby="brew-session-title">
      <div className={styles.sessionInner}>
        <header className={styles.sessionHeader}><button className={styles.endButton} onClick={requestExit} aria-label="추출 닫기"><ControlIcon name="close" />닫기</button>
          <div className={styles.recipeIdentity}><span>{method}</span><strong id="brew-session-title">{title}</strong></div>
          <span className={styles.stepCount}>{stepIndex + 1}/{preparedSteps.length}</span>
        </header>
        {confirmExit ? <section className={styles.sessionMain}><h2>추출을 잠시 멈췄어요.</h2><p>시간을 남겨두고 나중에 이어갈 수 있어요.</p>
          <button className="button-primary mt-4" onClick={close}>멈춘 상태로 닫기</button>
          <button className="button-secondary mt-3" onClick={() => setConfirmExit(false)}>추출 화면으로</button>
          <button className="mt-5 min-h-11 text-red-700" onClick={discard}>진행 중인 추출 버리기</button>
        </section> : completed ? <section className={styles.sessionMain}>
          <span className="text-accent">BREW COMPLETE</span><h2 className="mt-3 text-3xl font-semibold">오늘의 한 잔</h2>
          <p className="tnum mt-3">{formatBrewClock(elapsedSeconds)} · 원두 {dose}g · 목표 물 {water}g</p>
          {beans.length > 0 && (
            <label className="mt-6 w-full text-sm">
              어떤 원두로 내렸나요?
              <select className="field mt-2" value={beanId} onChange={(event) => setBeanId(event.target.value)}>
                <option value="">고르지 않음</option>
                {beans.map((bean) => {
                  const days = daysSinceRoast(bean.roastedOn);
                  return (
                    <option key={bean.id} value={bean.id}>
                      {bean.name}{days != null ? ` · 로스팅 +${days}일` : ""}
                    </option>
                  );
                })}
              </select>
            </label>
          )}
          <label className="mt-6 w-full text-sm">맛과 다음에 바꿀 점<textarea className="field mt-2 min-h-28" value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} placeholder="예: 단맛이 좋아요. 다음엔 조금 더 굵게." /></label>
          <button className="button-primary mt-5 w-full" onClick={saveResult}>추출 기록 저장</button>
          <button className="button-secondary mt-3" onClick={() => setCompleted(false)}>추출로 돌아가기</button>
          {message && <p role="alert">{message}</p>}
        </section> : <>
          <div className={styles.stepRail} aria-hidden="true">{preparedSteps.map((_, i) => <span key={i} className={i <= stepIndex ? styles.stepRailDone : undefined} />)}</div>
          <p className="sr-only" aria-live="polite" aria-atomic="true">{stepIndex + 1}단계. 누적 목표 {current.targetWater ?? "미기록"}그램. {current.desc}</p>
          <div className={styles.sessionMain}>
            <div className={styles.instruction} key={stepIndex}><span className={styles.stepTime}>{current.kind === "pour" ? "물 붓기" : current.kind === "drain" ? "배수 기다리기" : "잠시 기다리기"}</span><h3>{current.desc}</h3></div>
            <div className={styles.gauge}>
              <svg viewBox="0 0 104 104" role="progressbar" aria-label="현재 단계 시간 진행률" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(phaseProgress * 100)}>
                <circle className={styles.gaugeTrack} cx="52" cy="52" r="46" /><circle className={styles.gaugeProgress} cx="52" cy="52" r="46" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - phaseProgress)} />
              </svg>
              <div className={styles.gaugeValue}><span className={styles.gaugeLabel}>누적 목표 · 저울값 아님</span><strong key={current.targetWater}>{current.targetWater ?? "—"}<small>g</small></strong>
                <span className={styles.timer}>{formatBrewClock(elapsedSeconds)}</span>
                <span className={styles.timerState}>{!running ? "일시정지" : nextIn != null ? `${formatBrewClock(nextIn)} 후 다음 단계` : phaseRemaining > 0 ? `단계 종료까지 ${formatBrewClock(phaseRemaining)}` : "흐름이 멈추면 완료를 눌러 주세요"}</span>
              </div>
            </div>
            <dl className={styles.brewSpecs}><div><dt>원두</dt><dd>{dose}g</dd></div><div><dt>물 온도</dt><dd>{temp}°C</dd></div><div><dt>총 물량</dt><dd>{water}g</dd></div></dl>
            <button className="mt-3 min-h-11 text-[13px] text-mute" aria-pressed={sound} onClick={toggleSound}>단계 알림 소리 {sound ? "켜짐" : "꺼짐"}</button>
            <span className="text-[12px] text-mute">{running ? wakeStatus : "타이머를 다시 시작하면 이어집니다."}</span>
          </div>
          <footer className={styles.controls}><button className={styles.secondaryControl} onClick={() => move(-1)} disabled={stepIndex === 0} aria-label="이전 단계"><ControlIcon name="previous" /></button>
            <button className={styles.primaryControl} aria-label={running ? "타이머 일시정지" : "타이머 다시 시작"} onClick={() => { if (running) pause(); else { started.current = Date.now(); setRunning(true); } }}><ControlIcon name={running ? "pause" : "play"} /></button>
            {next ? <button className={styles.secondaryControl} onClick={() => move(1)} aria-label="다음 단계"><ControlIcon name="next" /></button> : <button className={styles.finishControl} onClick={finish}>완료</button>}
          </footer>
        </>}
      </div>
    </div>, document.body)}
  </>;
}
