import Link from "next/link";

/** notFound()가 Next 기본 영어 404를 띄우고 있었다. */
export default function NotFound() {
  return (
    <div className="px-[var(--pad)] py-20 text-center">
      <h1 className="m-0 text-[20px] font-bold tracking-[-.5px]">없는 페이지예요</h1>
      <p className="mt-2 text-[13px] leading-[1.7] text-mute">
        주소가 바뀌었거나 삭제된 레시피일 수 있어요.
      </p>
      <Link
        href="/"
        className="rounded-btn mt-6 inline-flex min-h-[50px] items-center bg-accent px-6 text-[14px] font-bold text-on-accent"
      >
        레시피 둘러보기
      </Link>
    </div>
  );
}
