/**
 * 사진을 보내기 전에 줄인다. 폰 원본은 4MB가 넘어 비용도 지연도 커진다.
 * 라벨 글자를 읽는 용도라 긴 변 1024px이면 충분하다.
 *
 * createImageBitmap + canvas는 전부 브라우저 기본 기능이다 — 라이브러리 없음.
 */
const MAX_EDGE = 1024;

export async function resizeForScan(
  file: File,
  maxEdge = MAX_EDGE,
): Promise<{ base64: string; mimeType: "image/jpeg" }> {
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("canvas-unavailable");
    ctx.drawImage(bitmap, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.8),
    );
    if (!blob) throw new Error("encode-failed");

    const buffer = await blob.arrayBuffer();
    // btoa는 큰 배열에서 스택을 넘긴다 — 조각으로 나눠 넣는다
    const bytes = new Uint8Array(buffer);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 0x8000) {
      binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    }
    return { base64: btoa(binary), mimeType: "image/jpeg" };
  } finally {
    bitmap.close();
  }
}
