"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "./ThemeProvider";
interface MinimapProps { trackerRef?: React.RefObject<HTMLDivElement | null>; activeFrame?: number; onSelectFrame?: (index: number) => void; }
export const MINIMAP_TOTAL_LINES = 20;
export const MINIMAP_TRACKER_MAX_X = 160;
const NAV = [{label:"Home",href:"/",frame:0},{label:"About",href:"/about",frame:1},{label:"Work",href:"/work",frame:2},{label:"Resume",href:"/resume",frame:3},{label:"Contact",href:"/contact",frame:4}];
// 출판 포트폴리오의 고정 가장자리 프레임을 모든 페이지가 공유합니다.
export function Minimap({trackerRef, activeFrame=0, onSelectFrame}:MinimapProps) {
 const pathname=usePathname(); const {theme,toggleTheme}=useTheme(); const [clock,setClock]=useState(""); const [open,setOpen]=useState(false);
 useEffect(()=>{const update=()=>setClock(new Intl.DateTimeFormat("ko-KR",{timeZone:"Asia/Seoul",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()));update();const timer=setInterval(update,1000);return()=>clearInterval(timer)},[]);
 return <>
  <Link href="/" className="portfolio-name print-hide">임동영</Link>
  <nav className="portfolio-categories print-hide" aria-label="주요 메뉴">{NAV.map(item=> pathname==="/" && onSelectFrame ? <button key={item.label} onClick={()=>onSelectFrame(item.frame)} aria-current={activeFrame===item.frame?"page":undefined}>{item.label}</button>:<Link key={item.label} href={item.href} aria-current={pathname===item.href?"page":undefined}>{item.label}</Link>)}</nav>
  <div className="portfolio-actions print-hide"><button onClick={toggleTheme} aria-label="테마 전환">{theme==="dark"?"Light":"Dark"}</button><button className="portfolio-menu-button" onClick={()=>setOpen(!open)} aria-label="메뉴" aria-expanded={open}><i/><i/></button></div>
  {open && <nav className="portfolio-menu print-hide" aria-label="전체 메뉴">{[...NAV,{label:"Gallery",href:"/craft",frame:2},{label:"Projects",href:"/projects",frame:4},{label:"Notes",href:"/notes",frame:5}].map(item=><Link key={item.label} href={item.href} onClick={()=>setOpen(false)}>{item.label}</Link>)}</nav>}
  {/* 원본 클론과 동일한 20개 눈금·빈 사각 트래커입니다. */}
  <div className="rauno-minimap print-hide" aria-label="눈금 미니맵">
    {Array.from({length:MINIMAP_TOTAL_LINES}).map((_,i)=><div key={i} className="rauno-minimap-line" style={{opacity:pathname==="/"&&i<3?0.35:1}} />)}
    {pathname==="/" ? <div ref={trackerRef} className="rauno-minimap-tracker" style={{transform:"translate3d(0px,0,0)"}} aria-hidden="true"/> : <>
      <Link href="/" className="rauno-minimap-tracker" data-active="false" style={{transform:"translate3d(0px,0,0)"}} aria-label="Home" title="Home"/>
      <Link href="/craft" className="rauno-minimap-tracker" data-active={pathname==="/craft"?"true":"false"} style={{transform:"translate3d(80px,0,0)"}} aria-label="Gallery" title="Gallery"/>
      <Link href="/projects" className="rauno-minimap-tracker" data-active={pathname==="/projects"?"true":"false"} style={{transform:"translate3d(140px,0,0)"}} aria-label="Projects" title="Projects"/>
    </>}
  </div>
  <footer className="portfolio-footer print-hide"><div className="portfolio-location"><time suppressHydrationWarning>{clock}</time><span>Seoul</span><span>© 임동영</span></div><div className="portfolio-ticker" aria-label="소개"><div>{[0,1].map(i=><span key={i} aria-hidden={i===1}>읽고, 만들고, 연결합니다. · AI · Media · Design · </span>)}</div></div></footer>
 </>;
}
