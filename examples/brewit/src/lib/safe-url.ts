/**
 * 화면에 href로 나가는 URL을 http(s)로 제한한다.
 *
 * sourceUrl은 사용자가 넣고, 저장되고, **모든 방문자에게 링크로 렌더된다**
 * (레시피는 RLS상 누구나 조회 가능). 스킴을 막지 않으면 `javascript:`나
 * `data:text/html`이 그대로 실행 가능한 링크가 된다.
 *
 * 원본 문자열이 아니라 파싱해서 정규화한 href를 돌려준다 —
 * `java\nscript:` 처럼 제어문자를 끼워 넣는 우회를 함께 막는다.
 */
export function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== "string" || !value.trim()) return null;
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null; // 상대 경로·빈 값·깨진 문자열
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  return url.href;
}

/** 검증기에서 쓰기 위한 술어. null(출처 없음)은 유효하다. */
export function isSafeHttpUrlOrNull(value: unknown): boolean {
  return value === null || value === undefined || safeHttpUrl(value) !== null;
}
