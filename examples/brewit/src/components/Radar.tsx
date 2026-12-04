type Axis = { label: string; v: number; max: number };

/** 오각형(5축)·CVA(8축) 공용. 값이 하나도 없으면 격자만 그려 "미평가"임을 보여준다. */
export function Radar({
  axes,
  size,
  labels = false,
}: {
  axes: Axis[];
  size: number;
  labels?: boolean;
}) {
  const n = axes.length;
  const cx = size / 2;
  const cy = size / 2;
  const R = size * (labels ? (n > 5 ? 0.3 : 0.34) : 0.42);
  const rings = labels ? 3 : 2;
  const pt = (i: number, frac: number) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + R * frac * Math.cos(a), cy + R * frac * Math.sin(a)] as const;
  };

  const grid: React.ReactNode[] = [];
  for (let r = 1; r <= rings; r++) {
    grid.push(
      <polygon
        key={`r${r}`}
        points={axes.map((_, i) => pt(i, r / rings).join(",")).join(" ")}
        fill="none"
        stroke="var(--hair)"
        strokeWidth={1}
      />,
    );
  }
  for (let i = 0; i < n; i++) {
    const [x, y] = pt(i, 1);
    grid.push(<line key={`l${i}`} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--hair)" strokeWidth={1} />);
  }

  // 전부 0이면 0점 오각형으로 오해되지 않게 격자만 남긴다
  const blank = axes.every((a) => !a.v);
  const aria = blank
    ? "아직 평가되지 않음"
    : axes.map((a) => `${a.label} ${Math.round(a.v * 10) / 10}`).join(", ");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={aria}>
      {grid}
      {!blank && (
        <>
          <polygon
            points={axes
              .map((a, i) => pt(i, Math.max(0, Math.min(1, a.v / a.max))).join(","))
              .join(" ")}
            fill="color-mix(in srgb, var(--accent) 12%, transparent)"
            stroke="var(--accent)"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />
          {axes.map((a, i) => {
            const [x, y] = pt(i, Math.max(0, Math.min(1, a.v / a.max)));
            return <circle key={i} cx={x} cy={y} r={labels ? 2.5 : 2} fill="var(--accent)" />;
          })}
          {labels &&
            axes.map((a, i) => {
              const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
              const lr = R + (n > 5 ? 20 : 17);
              return (
                <text
                  key={`t${i}`}
                  x={cx + lr * Math.cos(ang)}
                  y={cy + lr * Math.sin(ang) + 4}
                  fontSize={n > 5 ? 10 : 11}
                  fontWeight={600}
                  fill="var(--mute)"
                  textAnchor="middle"
                >
                  {/* 커핑 집계는 평균이라 소수가 나온다 — 8.666666이 찍히지 않게 */}
                  {a.label} {Math.round(a.v * 10) / 10}
                </text>
              );
            })}
        </>
      )}
    </svg>
  );
}
