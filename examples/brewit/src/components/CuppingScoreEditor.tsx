"use client";
import { useState } from "react";
import { CVA_SECTIONS, type Cva } from "@/lib/types";
import { cvaScore } from "@/lib/cva";
import { scoreComplete, type ScoreRow } from "@/lib/cupping-draft";

export function CuppingScoreEditor({ samples, rows, onScore, onNotes, disabled = false }: { samples: string[]; rows: ScoreRow[]; onScore: (index: number, key: keyof Cva, value: number) => void; onNotes: (index: number, value: string) => void; disabled?: boolean }) {
  const [index,setIndex] = useState(0);
  const row = rows[index];
  if (!row) return null;
  const answered = CVA_SECTIONS.filter(([key]) => row.cva[key]>0).length;
  return <section className="mt-5">
    <div className="segmented overflow-x-auto" aria-label="평가할 샘플">{samples.map((sample,i) => <button type="button" key={sample} aria-pressed={index===i} onClick={()=>setIndex(i)}>{sample}{rows[i] && scoreComplete(rows[i].cva) ? " ✓" : ""}</button>)}</div>
    <fieldset disabled={disabled} className="mt-5 disabled:opacity-50">
      <legend className="text-lg font-semibold">샘플 {samples[index]}</legend>
      <p className="mt-2 text-[13px] text-mute">{answered}/8 항목 · {scoreComplete(row.cva) ? "환산 점수 "+cvaScore(row.cva)?.toFixed(2) : "평가를 마치면 점수를 계산해요"}</p>
      <div className="mt-4 divide-y divide-hair">{CVA_SECTIONS.map(([key,label]) => <label className="flex items-center justify-between gap-4 py-3 text-sm" key={key}>{label}<select aria-label={`${samples[index]} ${label}`} className="field !w-28" value={row.cva[key]} onChange={(event)=>onScore(index,key,Number(event.target.value))}><option value={0}>미평가</option>{Array.from({length:9},(_,i)=><option value={i+1} key={i}>{i+1}점</option>)}</select></label>)}</div>
      <details className="mt-3"><summary className="min-h-11 cursor-pointer py-3 text-sm">감점 입력</summary><div className="grid grid-cols-2 gap-3">{(["nonUniform","defective"] as const).map((key)=><label className="text-sm" key={key}>{key==="nonUniform"?"비균일 컵":"결점 컵"}<select className="field mt-2" value={row.cva[key]} onChange={(event)=>onScore(index,key,Number(event.target.value))}>{Array.from({length:6},(_,i)=><option key={i}>{i}</option>)}</select></label>)}</div></details>
      <label className="mt-3 block text-sm">향미 노트<input className="field mt-2" value={row.notes} onChange={(event)=>onNotes(index,event.target.value)} placeholder="예: 자스민, 복숭아" maxLength={240}/></label>
    </fieldset>
    <div className="mt-4 flex justify-between gap-3"><button type="button" className="button-secondary" disabled={index===0} onClick={()=>setIndex(index-1)}>이전 샘플</button><button type="button" className="button-secondary" disabled={index===samples.length-1} onClick={()=>setIndex(index+1)}>다음 샘플</button></div>
  </section>;
}
