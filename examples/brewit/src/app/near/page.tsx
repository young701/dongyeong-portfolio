"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { findCafes, fmtDist, OverpassError, type Cafe } from "@/lib/cafes";
import { Icon } from "@/components/Icon";
import { PageHeader } from "@/components/PageHeader";

// Leaflet은 SSR에서 window를 찾지 못한다
const CafeMap = dynamic(() => import("@/components/CafeMap").then((m) => m.CafeMap), {
  ssr: false,
  loading: () => <div className="rounded-card h-[260px] w-full border border-hair bg-g10" />,
});

const RADII = [500, 1000, 1500, 3000];

export default function NearPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const [radius, setRadius] = useState(1500);
  const [hideChain, setHideChain] = useState(true);
  const [cafes, setCafes] = useState<Cafe[]>([]);
  const [me, setMe] = useState<{ lat: number; lon: number } | null>(null);
  const [showMap, setShowMap] = useState(false);

  function find() {
    if (!navigator.geolocation) {
      setStatus("error");
      setErr("이 브라우저는 위치 기능을 지원하지 않아요.");
      return;
    }
    setStatus("loading");
    setErr("");
    setShowMap(false);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setMe({ lat, lon });
        try {
          setCafes(await findCafes(lat, lon, radius));
          setStatus("done");
        } catch (e) {
          setStatus("error");
          setErr(e instanceof OverpassError ? e.message1 : "지도 데이터를 받지 못했어요.");
        }
      },
      (e) => {
        setStatus("error");
        setErr(
          e.code === 1
            ? "위치 권한이 거부됐어요. 브라우저 설정에서 허용해 주세요."
            : e.code === 3
              ? "위치를 가져오는 데 시간이 너무 걸렸어요."
              : "위치를 가져오지 못했어요.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  const list = hideChain ? cafes.filter((c) => !c.chain) : cafes;
  const cut = cafes.length - list.length;

  return (
    <>
      <PageHeader title="근처 카페" sub="반경 안의 카페를 지도에서 찾아요" />

      <div className="px-[var(--pad)] pt-4">
        <p className="rounded-[18px] border border-hair bg-g10 px-4 py-3.5 text-[11.5px] leading-[1.6] text-mute">
          위치는 지도 데이터를 받기 위해 <b className="font-semibold text-body">OpenStreetMap
          (overpass-api.de)</b>으로 전송됩니다. 저장하지 않고, 검색이 끝나면 사라집니다.
        </p>

        <div className="mt-3.5 flex gap-2">
          <select
            value={radius}
            onChange={(e) => setRadius(+e.target.value)}
            aria-label="검색 반경"
            className="min-h-[52px] w-24 shrink-0 rounded-full border border-hair bg-g10 px-4 text-ink"
          >
            {RADII.map((r) => (
              <option key={r} value={r}>
                {r >= 1000 ? `${r / 1000}km` : `${r}m`}
              </option>
            ))}
          </select>
          <button
            onClick={find}
            disabled={status === "loading"}
            className="pressable min-h-[52px] flex-1 rounded-full bg-accent text-[14px] font-bold text-on-accent disabled:opacity-50"
          >
            {status === "loading" ? "찾는 중…" : "내 주변 찾기"}
          </button>
        </div>

        {status === "done" && cafes.length > 0 && (
          <>
            <button
              onClick={() => setHideChain((v) => !v)}
              aria-pressed={hideChain}
              className={`pressable mt-2.5 min-h-11 rounded-full px-4 text-[13px] font-semibold ${
                hideChain ? "bg-accent text-on-accent" : "bg-g10 text-body"
              }`}
            >
              프랜차이즈 숨기기
            </button>

            <p className="mt-4 mb-1 text-[12px] leading-[1.6] text-mute" aria-live="polite">
              {list.length}곳 · 가까운 순{cut ? ` · 프랜차이즈 ${cut}곳 숨김` : ""}
              <br />
              지도에는 <b className="font-semibold">스페셜티 여부가 표시되지 않습니다.</b> 카페 목록일 뿐이니 직접 판단해 주세요.
            </p>

            <div className="section-rule mt-4" />
            {list.slice(0, 3).map((c, i) => (
              <a
                key={c.id}
                href={`https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=19/${c.lat}/${c.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${c.name}, ${fmtDist(c.dist)}. OpenStreetMap에서 새 탭으로 열기`}
                className="pressable flex min-h-11 items-center gap-3 border-b border-hair py-[15px] no-underline"
              >
                <span className="tnum text-[11px] font-bold tracking-[.1em] text-accent">0{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <h4 className="m-0 mb-[3px] text-[14px] font-semibold">{c.name}</h4>
                  <p className="tnum m-0 text-[12.5px] text-mute">
                    {fmtDist(c.dist)}
                    {c.addr ? ` · ${c.addr}` : ""}
                  </p>
                </div>
                <Icon name="arrow" className="h-[17px] w-[17px] text-mute" />
              </a>
            ))}

            {me && (
              <section className="mt-5 rounded-[22px] border border-hair bg-g10 p-4" aria-labelledby="map-toggle-title">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 id="map-toggle-title" className="m-0 text-[14px] font-bold text-ink">지도에서 보기</h2>
                    <p className="mt-1 text-[12px] leading-[1.5] text-mute">지도를 열 때만 불러와요.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowMap((value) => !value)}
                    aria-expanded={showMap}
                    aria-controls="nearby-map"
                    className="pressable min-h-11 rounded-full bg-g20 px-4 text-[13px] font-semibold text-body"
                  >
                    {showMap ? "지도 닫기" : "지도 열기"}
                  </button>
                </div>
                {showMap && <div id="nearby-map" className="mt-4"><CafeMap center={me} cafes={list} /></div>}
              </section>
            )}

            {list.length > 3 && (
              <section aria-labelledby="more-cafes-title">
                <h2 id="more-cafes-title" className="mt-7 mb-0 text-[14px] font-bold text-ink">더 가까운 카페</h2>
                {list.slice(3).map((c) => (
                  <a
                    key={c.id}
                    href={`https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lon}#map=19/${c.lat}/${c.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${c.name}, ${fmtDist(c.dist)}. OpenStreetMap에서 새 탭으로 열기`}
                    className="pressable flex min-h-11 items-center gap-3 border-b border-hair py-[15px] no-underline"
                  >
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 mb-[3px] text-[14px] font-semibold">{c.name}</h3>
                      <p className="tnum m-0 text-[12.5px] text-mute">{fmtDist(c.dist)}{c.addr ? ` · ${c.addr}` : ""}</p>
                    </div>
                    <Icon name="arrow" className="h-[17px] w-[17px] text-mute" />
                  </a>
                ))}
              </section>
            )}
          </>
        )}

        {status === "done" && !list.length && (
          <p className="px-8 py-14 text-center text-[13.5px] leading-[1.7] text-mute">
            보여줄 곳이 없어요.
            {cut ? (
              <>
                <br />
                프랜차이즈 {cut}곳을 숨기고 있어요.
              </>
            ) : (
              <>
                <br />
                반경을 넓혀보세요.
              </>
            )}
          </p>
        )}

        {status === "error" && (
          <p className="px-8 py-14 text-center text-[13.5px] leading-[1.7] text-mute">{err}</p>
        )}
      </div>
    </>
  );
}
