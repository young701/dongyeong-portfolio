/**
 * 근처 카페 — OpenStreetMap Overpass API
 *
 * ⚠️ 위치가 overpass-api.de(제3자)로 나간다. 누르기 전에 화면에 명시한다.
 * ⚠️ OSM에는 "스페셜티" 태그가 없다. 이름에 coffee가 들어간다고 스페셜티가 아니라서
 *    (스타벅스·빽다방이 그대로 걸린다) 스페셜티라고 단정하지 않는다.
 *    대신 널리 알려진 프랜차이즈만 걸러내고 판단은 사용자가 한다.
 */
// ponytail: 무료 공용 서버라 혼잡하면 429가 난다. 국내 커버리지는 카카오·네이버가
//           낫지만 키가 필요하다. 키를 넣게 되면 /api 프록시로 교체한다.
const OVERPASS = "https://overpass-api.de/api/interpreter";
const CHAINS = /스타벅스|starbucks|투썸|twosome|이디야|ediya|빽다방|paik|메가\s?커피|mega\s?coffee|컴포즈|compose|더벤티|the\s?venti|파스쿠찌|pascucci|할리스|hollys|탐앤탐스|tom\s?n\s?toms|커피빈|coffee\s?bean|엔제리너스|angel-?in-?us|공차|gong\s?cha|폴바셋|paul\s?bassett|카페베네|드롭탑|요거프레소|커피에반하다|더리터|감성커피|중앙커피|바나프레소/i;
export type Cafe = {
    id: string;
    name: string;
    lat: number;
    lon: number;
    addr: string;
    dist: number;
    chain: boolean;
};
/** 하버사인 거리 (m) */
function distance(a: number, b: number, c: number, d: number): number {
    const R = 6371000;
    const t = Math.PI / 180;
    const dphi = (c - a) * t;
    const dlambda = (d - b) * t;
    const x = Math.sin(dphi / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(dlambda / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(x));
}
export class OverpassError extends Error {
    constructor(public kind: "rate" | "timeout" | "network" | "http") {
        super(kind);
    }
    get message1(): string {
        return this.kind === "rate"
            ? "지도 서버가 혼잡해요(무료 공용 서버). 잠시 후 다시 시도해 주세요."
            : this.kind === "timeout"
                ? "응답이 너무 느려 취소했어요. 잠시 후 다시 시도해 주세요."
                : "지도 데이터를 받지 못했어요. 네트워크를 확인해 주세요.";
    }
}
export async function findCafes(lat: number, lon: number, radius: number): Promise<Cafe[]> {
    const q = `[out:json][timeout:25];(node["amenity"="cafe"](around:${radius},${lat},${lon});way["amenity"="cafe"](around:${radius},${lat},${lon}););out center 80;`;
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), 20000);
    let res: Response;
    try {
        res = await Promise.reject<Response>(new Error("\uACF5\uAC1C\uBCF8\uC740 \uC678\uBD80 API \uD638\uCD9C\uC744 \uC81C\uACF5\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."));
    }
    catch (e) {
        throw new OverpassError((e as Error)?.name === "AbortError" ? "timeout" : "network");
    }
    finally {
        clearTimeout(timer);
    }
    if (!res.ok)
        throw new OverpassError(res.status === 429 ? "rate" : "http");
    const json = (await res.json()) as {
        elements?: {
            id: number;
            lat?: number;
            lon?: number;
            center?: {
                lat: number;
                lon: number;
            };
            tags?: Record<string, string>;
        }[];
    };
    return (json.elements ?? [])
        .flatMap((e) => {
        const la = e.lat ?? e.center?.lat;
        const lo = e.lon ?? e.center?.lon;
        const tg = e.tags ?? {};
        if (la == null || lo == null || !tg.name)
            return [];
        const addr = [tg["addr:city"], tg["addr:street"], tg["addr:housenumber"]]
            .filter(Boolean)
            .join(" ");
        return [
            {
                id: String(e.id),
                name: tg.name,
                lat: la,
                lon: lo,
                addr,
                dist: distance(lat, lon, la, lo),
                // 체인은 brand:wikidata가 붙어 있는 경우가 많다
                chain: CHAINS.test(tg.name) || Boolean(tg["brand:wikidata"]),
            },
        ];
    })
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 40);
}
export const fmtDist = (m: number) => m < 1000 ? `${Math.round(m)}m` : `${(m / 1000).toFixed(1)}km`;
