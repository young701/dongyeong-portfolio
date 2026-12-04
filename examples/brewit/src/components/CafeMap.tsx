"use client";

import { useEffect, useRef } from "react";
import type { Map as LMap, LayerGroup } from "leaflet";
import type { Cafe } from "@/lib/cafes";
import { fmtDist } from "@/lib/cafes";

/**
 * Leaflet + OSM 타일. 키가 필요 없다.
 * 구글 맵을 안 쓴 이유: 한국은 정밀 지도 국외 반출이 제한돼 상세도가 크게 떨어지고,
 * Places API는 브라우저에서 직접 못 불러 프록시가 하나 더 필요하다.
 * 국내 POI 품질이 중요해지면 카카오맵(키 필요)으로 교체하는 게 맞다.
 */
export function CafeMap({
  center,
  cafes,
  onPick,
}: {
  center: { lat: number; lon: number };
  cafes: Cafe[];
  onPick?: (id: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<LMap | null>(null);
  const layer = useRef<LayerGroup | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      // Leaflet은 window를 요구하므로 클라이언트에서만 불러온다
      const L = (await import("leaflet")).default;
      if (cancelled || !el.current || map.current) return;

      map.current = L.map(el.current, { attributionControl: true }).setView(
        [center.lat, center.lon],
        15,
      );
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);

      L.circleMarker([center.lat, center.lon], {
        radius: 7,
        color: "#fff",
        weight: 2,
        fillColor: "#6F4E37",
        fillOpacity: 1,
      })
        .addTo(map.current)
        .bindTooltip("내 위치");
    })();
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
  }, [center.lat, center.lon]);

  useEffect(() => {
    (async () => {
      const L = (await import("leaflet")).default;
      if (!map.current || !layer.current) return;
      layer.current.clearLayers();
      for (const c of cafes) {
        L.circleMarker([c.lat, c.lon], {
          radius: 6,
          color: "#fff",
          weight: 1.5,
          fillColor: c.chain ? "#9A9691" : "#6F4E37",
          fillOpacity: 1,
        })
          .addTo(layer.current)
          .bindPopup(
            `<b>${c.name.replace(/[<>&]/g, "")}</b><br>${fmtDist(c.dist)}`,
          )
          .on("click", () => onPick?.(c.id));
      }
    })();
  }, [cafes, onPick]);

  return (
    <div
      ref={el}
      className="rounded-card h-[260px] w-full overflow-hidden border border-hair"
      role="application"
      aria-label="근처 카페 지도"
    />
  );
}
