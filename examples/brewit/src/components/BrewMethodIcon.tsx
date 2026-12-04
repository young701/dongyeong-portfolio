import type { Recipe } from "@/lib/types";

type Method = Recipe["method"];

const common = "fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:1.55]";

export function BrewMethodIcon({ method, className = "" }: { method: Method; className?: string }) {
  const drawing = {
    V60: <><path d="M5 6h18l-5 13H10z" /><path d="M9 22h10M14 19v3" /><path d="M9 9h10M11 12h6" /></>,
    칼리타: <><path d="M5 8h18l-3 11H8z" /><path d="M7 5h14M8 22h12" /><path d="M10 11v5m4-5v5m4-5v5" /></>,
    멜리타: <><path d="M6 7h15l-4 12H9z" /><path d="M9 22h9M12 19v3" /><path d="M21 10h2a2 2 0 0 1 0 4h-3" /></>,
    클레버: <><path d="M6 7h16l-3 12H9z" /><path d="M8 4h12M10 22h8" /><path d="M22 10h2a2 2 0 0 1 0 4h-3" /></>,
    케맥스: <><path d="M8 3h12l-3 8 4 12H7l4-12z" /><path d="M10 8h8M9 19h10" /><path d="M10.5 12h7" /></>,
    에어로프레스: <><path d="M9 3h10v16H9z" /><path d="M11 6h6M7 22h14" /><path d="M12 3V1m4 2V1" /><path d="M11 16h6" /></>,
    오리가미: <><path d="M4 7h20l-6 13H10z" /><path d="m7 8 4 11m2-11 1 11m4-11-2 11m5-11-4 11" /><path d="M9 23h10" /></>,
  } satisfies Record<Method, React.ReactNode>;

  return <svg viewBox="0 0 28 28" aria-hidden="true" className={`${common} ${className}`}>{drawing[method]}</svg>;
}
