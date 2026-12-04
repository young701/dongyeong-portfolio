"use client";
import { useEffect, useRef, useState } from "react";
import { addBean, getBeans, removeBean, BREWIT_STORAGE_EVENT } from "@/lib/browser-storage";
import { createBean, daysSinceRoast, normalizeScan, beanSummary, EMPTY_SCAN, type Bean, type BeanScan } from "@/lib/beans";
import { resizeForScan } from "@/lib/resize-image";
import { getBrewHistory, brewsForBean, type BrewRecord } from "@/lib/brew-history";
import { Icon } from "@/components/Icon";
type Stage = "idle" | "reading" | "review";
const field = "mt-1.5 w-full rounded-[14px] border border-hair bg-g10 px-3.5 py-3 text-[15px] text-ink outline-none focus:border-accent";
const label = "block text-[13px] font-semibold text-body";
export function BeanScanner() {
    const [beans, setBeans] = useState<Bean[]>([]);
    const [history, setHistory] = useState<BrewRecord[]>([]);
    const [stage, setStage] = useState<Stage>("idle");
    const [scan, setScan] = useState<BeanScan>(EMPTY_SCAN);
    const [rawDate, setRawDate] = useState("");
    const [confirmed, setConfirmed] = useState(false);
    const [notice, setNotice] = useState("");
    const fileRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        const load = () => {
            setBeans(getBeans());
            setHistory(getBrewHistory());
        };
        load();
        window.addEventListener(BREWIT_STORAGE_EVENT, load);
        window.addEventListener("storage", load);
        window.addEventListener("brewit:history", load); // 추출을 마치면 이 화면도 따라온다
        return () => {
            window.removeEventListener(BREWIT_STORAGE_EVENT, load);
            window.removeEventListener("storage", load);
            window.removeEventListener("brewit:history", load);
        };
    }, []);
    async function onPick(file: File) {
        setStage("reading");
        setNotice("");
        try {
            const { base64, mimeType } = await resizeForScan(file);
            const res = await Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."));
            const data = await res.json().catch(() => null);
            if (!res.ok) {
                // 스캔이 안 되면 빈 폼으로 넘어간다 — 직접 적을 수 있어야 한다
                setScan(EMPTY_SCAN);
                setRawDate("");
                setStage("review");
                setNotice(data?.error ?? "사진을 읽지 못했어요. 직접 입력해 주세요.");
                return;
            }
            const next = normalizeScan(data?.scan);
            setScan(next);
            setRawDate(next.roastedOn ?? "");
            setStage("review");
            setNotice(data?.empty ? "봉투에서 읽어낸 정보가 없어요. 직접 입력해 주세요." : "");
        }
        catch {
            setScan(EMPTY_SCAN);
            setRawDate("");
            setStage("review");
            setNotice("사진을 처리하지 못했어요. 직접 입력해 주세요.");
        }
        finally {
            if (fileRef.current)
                fileRef.current.value = "";
        }
    }
    function save() {
        const bean = createBean({ ...scan, roastedOn: rawDate || null });
        if (!addBean(bean)) {
            setNotice("브라우저 저장 공간을 확인해 주세요.");
            return;
        }
        setBeans(getBeans());
        setStage("idle");
        setScan(EMPTY_SCAN);
        setRawDate("");
        setConfirmed(false);
        setNotice("원두를 저장했어요.");
    }
    const set = <K extends keyof BeanScan>(k: K, v: BeanScan[K]) => setScan((c) => ({ ...c, [k]: v }));
    if (stage === "review") {
        return (<div className="px-[var(--pad)] pb-6">
        <div className="rounded-[18px] border border-hair bg-g10 p-4">
          <p className="m-0 text-[13px] font-semibold text-ink">읽은 내용을 확인해 주세요</p>
          <p className="mt-1.5 text-[12.5px] leading-[1.6] text-mute">
            사진에서 읽은 값이라 틀릴 수 있어요. 봉투와 맞는지 보고 고친 뒤 저장하세요.
          </p>
        </div>
        {notice && <p className="mt-3 text-[13px] font-semibold text-accent" role="status">{notice}</p>}

        <div className="mt-5 space-y-4">
          <label className={label}>원두 이름
            <input className={field} value={scan.name} onChange={(e) => set("name", e.target.value)} maxLength={80} placeholder="예: 예가체프 코체레"/>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={label}>로스터리
              <input className={field} value={scan.roaster ?? ""} onChange={(e) => set("roaster", e.target.value || null)} maxLength={60}/>
            </label>
            <label className={label}>원산지
              <input className={field} value={scan.origin ?? ""} onChange={(e) => set("origin", e.target.value || null)} maxLength={60}/>
            </label>
            <label className={label}>품종
              <input className={field} value={scan.variety ?? ""} onChange={(e) => set("variety", e.target.value || null)} maxLength={60}/>
            </label>
            <label className={label}>가공방식
              <input className={field} value={scan.process ?? ""} onChange={(e) => set("process", e.target.value || null)} maxLength={40}/>
            </label>
          </div>
          <label className={label}>로스팅 날짜
            {/* 네이티브 date 입력 — 피커 라이브러리를 들이지 않는다 */}
            <input type="date" className={field} value={rawDate} onChange={(e) => setRawDate(e.target.value)}/>
            {!scan.roastedOn && <span className="mt-1.5 block text-[12px] font-normal text-mute">사진에서 날짜를 읽지 못했어요. 직접 골라주세요.</span>}
          </label>
          <label className={label}>테이스팅 노트
            <input className={field} value={scan.notes.join(", ")} onChange={(e) => set("notes", e.target.value.split(",").map((n) => n.trim()).filter(Boolean).slice(0, 8))} placeholder="쉼표로 구분"/>
          </label>
        </div>

        <label className="mt-5 flex min-h-11 items-start gap-2.5 text-[13.5px] leading-[1.5] text-body">
          <input type="checkbox" className="mt-0.5" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)}/>
          봉투와 대조해서 확인했어요
        </label>

        <button onClick={save} disabled={!confirmed} className="pressable mt-4 w-full rounded-full bg-accent px-4 py-4 text-[15px] font-bold text-on-accent disabled:opacity-40">
          원두 저장
        </button>
        <button onClick={() => { setStage("idle"); setConfirmed(false); setNotice(""); }} className="mt-2 w-full py-3 text-[13px] font-semibold text-mute">
          취소
        </button>
      </div>);
    }
    return (<div className="px-[var(--pad)] pb-6">
      {/* capture 속성이 폰에서 바로 카메라를 연다 — 네이티브 */}
      <input ref={fileRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f)
        void onPick(f); }}/>
      <button onClick={() => fileRef.current?.click()} disabled={stage === "reading"} className="pressable flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-4 text-[15px] font-bold text-on-accent disabled:opacity-50">
        <Icon name="plus" className="h-[18px] w-[18px] [stroke-width:2.4]"/>
        {stage === "reading" ? "사진을 읽는 중…" : "봉투 사진 찍기"}
      </button>
      <p className="mt-2.5 text-[12px] leading-[1.6] text-mute">
        사진은 내용을 읽기 위해 <b className="font-semibold text-body">Google Gemini</b>로 전송됩니다.
        저장하지 않고, 읽고 나면 사라집니다. 읽은 값은 저장 전에 직접 확인합니다.
      </p>
      {notice && <p className="mt-3 text-[13px] font-semibold text-accent" role="status">{notice}</p>}

      {beans.length > 0 ? (<section className="mt-8">
          <h2 className="mb-1 text-[15px] font-bold text-ink">내 원두 {beans.length}</h2>
          {beans.map((b) => {
                const days = daysSinceRoast(b.roastedOn);
                const brews = brewsForBean(b.id, history);
                return (<div key={b.id} className="flex items-start gap-3 border-b border-hair py-4">
                <div className="min-w-0 flex-1">
                  <p className="m-0 text-[15px] font-semibold text-ink">{b.name}</p>
                  <p className="mt-1 text-[12.5px] text-mute">
                    {[b.roaster, beanSummary(b)].filter(Boolean).join(" · ") || "추가 정보 없음"}
                  </p>
                  {b.notes.length > 0 && (<div className="mt-2 flex flex-wrap gap-1.5">
                      {b.notes.map((n) => (<span key={n} className="rounded-full bg-g10 px-2.5 py-1 text-[11.5px] text-body">{n}</span>))}
                    </div>)}
                  {brews.length > 0 && (<details className="mt-2.5">
                      <summary className="cursor-pointer text-[12.5px] font-semibold text-accent">
                        이 원두로 내린 기록 {brews.length}건
                      </summary>
                      <ul className="mt-2 list-none space-y-1.5 p-0">
                        {brews.slice(0, 5).map((brew) => (<li key={brew.id} className="text-[12.5px] leading-[1.5] text-mute">
                            <span className="font-semibold text-body">{brew.recipe.title}</span>
                            <span className="tnum"> · {brew.finishedAt.slice(0, 10)}</span>
                            {brew.note && <span className="block text-mute">{brew.note}</span>}
                          </li>))}
                      </ul>
                    </details>)}
                </div>
                <div className="shrink-0 text-right">
                  {days != null ? (<p className="tnum m-0 text-[13px] font-bold text-accent">로스팅 +{days}일</p>) : (<p className="m-0 text-[12px] text-mute">날짜 없음</p>)}
                  <button onClick={() => { if (removeBean(b.id))
                    setBeans(getBeans()); }} className="mt-1 min-h-11 text-[12px] text-mute" aria-label={`${b.name} 삭제`}>
                    삭제
                  </button>
                </div>
              </div>);
            })}
        </section>) : (<p className="px-4 py-14 text-center text-[13.5px] leading-[1.7] text-mute">
          아직 기록한 원두가 없어요.
        </p>)}
    </div>);
}
