/** 서버 컴포넌트가 데이터를 기다리는 동안. 없으면 흰 화면이 그대로 보인다. */
export default function Loading() {
  return (
    <div className="px-[var(--pad)] pt-8" aria-busy="true" aria-label="불러오는 중">
      <div className="h-6 w-32 animate-pulse rounded bg-g20" />
      <div className="mt-6 space-y-5">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="border-b border-hair pb-5">
            <div className="h-4 w-3/4 animate-pulse rounded bg-g20" />
            <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-g20" />
          </div>
        ))}
      </div>
    </div>
  );
}
