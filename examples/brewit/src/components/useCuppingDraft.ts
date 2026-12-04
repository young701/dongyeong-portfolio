"use client";
import { useEffect, useState } from "react";
import { blankRows, validScoreDraft, type ScoreRow } from "@/lib/cupping-draft";

export function useCuppingDraft(id: string, count: number) {
  const [who,setWho] = useState("");
  const [rows,setRows] = useState<ScoreRow[]>([]);
  const [loadedKey,setLoadedKey] = useState("");
  const [draftStatus,setDraftStatus] = useState("");
  const key = "brewit.cupping-draft.v1."+id;
  useEffect(()=>{
    if (!count) return;
    const frame=requestAnimationFrame(()=>{
      try {
        const value:unknown=JSON.parse(localStorage.getItem(key)??"null");
        if(validScoreDraft(value,count)){setWho(value.who);setRows(value.rows);}
        else {setWho("");setRows(blankRows(count));}
      } catch {setRows(blankRows(count));}
      setLoadedKey(key);
    });
    return ()=>cancelAnimationFrame(frame);
  },[key,count]);
  useEffect(()=>{
    if(loadedKey!==key||rows.length!==count||!count)return;
    const timer=setTimeout(()=>{try{localStorage.setItem(key,JSON.stringify({who,rows}));setDraftStatus("평가 초안이 이 기기에 저장됨");}catch{setDraftStatus("초안을 저장하지 못했어요. 입력 내용을 확인해 주세요.");}},250);
    return ()=>clearTimeout(timer);
  },[who,rows,count,key,loadedKey]);
  return {who,setWho,rows,setRows,draftStatus};
}
