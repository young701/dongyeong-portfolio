"use client";
import Image from "next/image";
import { useState, type KeyboardEvent } from "react";
import type { YouTubeSource } from "@/lib/youtube";
export function YouTubeImporter({ onSelect }: {
    onSelect: (source: YouTubeSource) => void;
}) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<YouTubeSource[]>([]);
    const [pending, setPending] = useState(false);
    const [message, setMessage] = useState("");
    async function search() {
        if (!query.trim())
            return;
        setPending(true);
        setMessage("");
        try {
            const response = await Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."));
            const payload = await response.json() as {
                results?: YouTubeSource[];
                error?: string;
                configured?: boolean;
            };
            if (!response.ok) {
                setResults([]);
                setMessage(payload.error ?? "검색하지 못했습니다.");
            }
            else if (payload.error) {
                setResults([]);
                setMessage(payload.error);
            }
            else {
                setResults(payload.results ?? []);
                setMessage(payload.results?.length ? "" : "일치하는 영상을 찾지 못했습니다.");
            }
        }
        catch {
            setMessage("YouTube 검색 서버에 연결하지 못했습니다.");
        }
        setPending(false);
    }
    return (<section className="mb-8 rounded-[22px] bg-g10 p-4.5">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#ff3b30] text-[13px] text-white" aria-hidden="true">▶</span>
        <div>
          <h2 className="m-0 text-[15px] font-bold text-ink">영상 검색 · 출처 연결</h2>
          <p className="mt-0.5 text-[12px] leading-[1.5] text-mute">제목과 출처만 연결해요. 물량·시간은 직접 입력합니다.</p>
        </div>
      </div>
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="youtube-query">YouTube URL 또는 검색어</label>
        <input id="youtube-query" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => { if (event.key === "Enter") {
        event.preventDefault();
        void search();
    } }} className="min-w-0 flex-1 rounded-full border border-hair bg-bg px-4 py-3 text-[14px] text-ink outline-none placeholder:text-faint focus:border-accent" placeholder="URL 또는 검색어"/>
        <button type="button" onClick={() => void search()} disabled={pending || !query.trim()} className="pressable shrink-0 rounded-full bg-ink px-4 text-[13px] font-bold text-bg disabled:opacity-40">{pending ? "검색 중…" : "찾기"}</button>
      </div>
      {message && <p className="mt-3 text-[12.5px] leading-[1.55] text-mute" role="status">{message}</p>}
      {results.length > 0 && (<ul className="m-0 mt-4 list-none divide-y divide-hair border-t border-hair p-0">
          {results.map((source) => (<li key={source.id}>
              <button type="button" onClick={() => { onSelect(source); setResults([]); setMessage("영상 출처를 연결했습니다. 아래 수치를 확인해 주세요."); }} className="pressable flex w-full items-center gap-3 py-3 text-left">
                {source.thumbnail ? <Image src={source.thumbnail} alt="" width={112} height={63} className="h-[63px] w-28 shrink-0 rounded-[12px] object-cover"/> : <span className="h-[63px] w-28 shrink-0 rounded-[12px] bg-wash"/>}
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-[13px] font-semibold leading-[1.4] text-ink">{source.title}</span>
                  <span className="mt-1 block truncate text-[11.5px] text-mute">{source.channel}</span>
                </span>
              </button>
            </li>))}
        </ul>)}
    </section>);
}
