"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

const TABS = [
  { href: "/", label: "브루", icon: "compass" as const },
  { href: "/cupping", label: "커핑", icon: "cup" as const },
  { href: "/saved", label: "보관함", icon: "star" as const },
  { href: "/profile", label: "프로필", icon: "user" as const },
];

export function Dock() {
  const path = usePathname();
  if (path.startsWith("/login") || path.startsWith("/create") || path === "/cupping/new") return null;
  const active = (href: string) => (href === "/" ? path === "/" || path.startsWith("/recipe/") || path === "/recipes" || path === "/rank" : path.startsWith(href));

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 mx-auto flex max-w-[var(--maxw)] items-center gap-2.5 px-3"
      style={{ paddingBottom: "calc(var(--safeb) + 12px)" }}
    >
      <nav
        aria-label="주요 메뉴"
        className="floating-dock pointer-events-auto flex h-[var(--navh)] min-w-0 flex-1 items-stretch rounded-full p-1.5"
      >
        {TABS.map((t) => {
          const on = active(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={on ? "page" : undefined}
              className={`pressable relative flex min-h-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold ${
                on ? "bg-surface-raised text-accent" : "text-mute"
              }`}
            >
              <Icon
                name={t.icon}
                className={`h-[22px] w-[22px] ${on ? "[stroke-width:2.2]" : ""}`}
              />
              {t.label}
            </Link>
          );
        })}
      </nav>
      <Link
        href={path.startsWith("/cupping") ? "/cupping/new" : "/create"}
        aria-label={path.startsWith("/cupping") ? "새 커핑 세션" : "새 레시피 기록"}
        aria-current={path.startsWith("/create") ? "page" : undefined}
        className={`pressable pointer-events-auto grid h-14 w-14 shrink-0 place-items-center rounded-full shadow-[0_4px_16px_rgba(37,40,35,.12)] ${
          path.startsWith("/create") ? "bg-ink text-bg" : "bg-accent text-on-accent"
        }`}
      >
        <Icon name="plus" className="h-6 w-6 [stroke-width:2.3]" />
      </Link>
    </div>
  );
}
