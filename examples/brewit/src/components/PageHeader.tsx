import Link from "next/link";
import { Icon } from "./Icon";

/** 화면 6개가 같은 머리말 구조를 쓴다. back은 탭이 아닌 화면에만. */
export function PageHeader({
  title,
  sub,
  back,
}: {
  title: string;
  sub?: string;
  back?: string;
}) {
  return (
    <header className="px-[var(--pad)] pt-6 pb-2 sm:pt-8">
      {back && (
        <Link
          href={back}
          aria-label="뒤로"
          className="-ml-2 mb-1 flex h-10 w-10 items-center justify-center rounded-full text-mute"
        >
          <Icon name="back" />
        </Link>
      )}
      <h1 className="m-0 text-[clamp(24px,6vw,30px)] font-bold leading-[1.15] tracking-[-.8px] text-ink">
        {title}
      </h1>
      {sub && <p className="mt-2 text-[13px] leading-[1.55] text-mute">{sub}</p>}
    </header>
  );
}
