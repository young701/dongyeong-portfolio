/**
 * 로그인 후 돌아갈 곳을 같은 출처로 제한한다.
 *
 * 문자열 검사(`startsWith("/") && !startsWith("//")`)로는 막을 수 없다.
 * WHATWG URL이 http 스킴에서 백슬래시를 슬래시로 바꾸므로
 * "/\evil.com"이 http://evil.com/ 이 된다.
 *
 * 상대 경로가 아니라 **해석이 끝난 절대 URL**을 돌려준다.
 * "//evil.com" 같은 pathname은 다시 파싱될 때 프로토콜 상대 URL로 되살아나서,
 * 경로만 넘기면 호출부에서 우회가 부활한다.
 */
export function safeNextUrl(requested: string | null, origin: string, fallback = "/profile"): string {
  const base = new URL(fallback, origin).href;
  if (!requested) return base;
  let target: URL;
  try {
    target = new URL(requested, origin);
  } catch {
    return base;
  }
  return target.origin === origin ? target.href : base;
}

/**
 * origin을 모르는 곳(서버 컴포넌트)에서 쓰는 경로 버전.
 * 항상 슬래시 하나로 시작하는 경로를 돌려준다 — "//evil.com"이 돌아가면
 * router.push나 <a href>에서 프로토콜 상대 URL로 되살아난다.
 */
export function safeNextPath(requested: string | null | undefined, fallback = "/profile"): string {
  if (!requested) return fallback;
  let target: URL;
  try {
    // 출처는 판정에만 쓰는 더미다. 결과에는 남지 않는다.
    target = new URL(requested, "http://x.invalid");
  } catch {
    return fallback;
  }
  if (target.origin !== "http://x.invalid") return fallback;
  const path = `${target.pathname}${target.search}`;
  return "/" + path.replace(/^\/+/, "");
}
