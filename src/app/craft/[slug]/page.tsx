import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { CRAFT_ITEMS } from "@/data/dongyeong";
import { ReadingScan } from "@/components/MotionElements";
import { Minimap } from "@/components/Minimap";

export function generateStaticParams() {
  return CRAFT_ITEMS.map((item) => ({ slug: item.slug }));
}

export default async function CraftDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = CRAFT_ITEMS.findIndex((item) => item.slug === slug);
  if (idx === -1) notFound();

  const item = CRAFT_ITEMS[idx];
  const prevItem = idx > 0 ? CRAFT_ITEMS[idx - 1] : null;
  const nextItem = idx < CRAFT_ITEMS.length - 1 ? CRAFT_ITEMS[idx + 1] : null;

  return (
    <div className="dd-root min-h-screen pb-28">
      <Minimap />
      <ReadingScan target="#content" label="" />

      <div className="dd-container">
        <div
          className="mb-6 flex items-center justify-between text-xs"
          style={{ color: "var(--colors-gray11)" }}
        >
          <Link href="/work" className="underline-offset-4 hover:underline">
            ← Work 목록
          </Link>
          <span style={{ fontFamily: "var(--fonts-mono)" }}>{item.date}</span>
        </div>

        <header className="mb-8">
          <h1
            className="text-2xl font-medium tracking-tight sm:text-4xl"
            style={{ color: "var(--colors-gray12)" }}
          >
            {item.title}
          </h1>
          <p className="mt-3 text-base leading-[1.78]" style={{ color: "var(--colors-gray11)" }}>
            {item.summary}
          </p>
        </header>

        {item.image ? (
          <figure
            className="mb-8 overflow-hidden rounded-xl border"
            style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--colors-gray2)" }}
          >
            <img src={item.image} alt={item.title} className="block w-full" />
          </figure>
        ) : item.flowSteps ? (
          <div
            className="mb-8 grid grid-cols-1 gap-3 rounded-xl border p-5 sm:grid-cols-3"
            style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--sheet-bg)" }}
          >
            {item.flowSteps.map((step, i) => (
              <div
                key={step}
                className="flex items-center gap-3 rounded-lg border px-3.5 py-3"
                style={{ borderColor: "var(--colors-gray4)", backgroundColor: "var(--colors-gray2)" }}
              >
                <span
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--accent-ink)",
                    fontFamily: "var(--fonts-mono)",
                  }}
                >
                  {i + 1}
                </span>
                <span className="text-sm font-medium" style={{ color: "var(--colors-gray12)" }}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className="space-y-4 text-base leading-[1.8]" style={{ color: "var(--colors-gray11)" }}>
          {item.details.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border px-2.5 py-0.5 text-[11px]"
              style={{
                borderColor: "var(--colors-gray6)",
                color: "var(--colors-gray11)",
                fontFamily: "var(--fonts-mono)",
              }}
            >
              {tag}
            </span>
          ))}
        </div>

        {item.href && (
          <div className="mt-8">
            <Link
              href={item.href}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-opacity hover:opacity-85"
              style={{ backgroundColor: "var(--accent)", color: "var(--accent-ink)" }}
            >
              <span>전체 상세 보기</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        <nav
          className="mt-16 flex items-center justify-between border-t pt-6 text-sm"
          style={{ borderColor: "var(--colors-gray6)" }}
        >
          {prevItem ? (
            <Link href={`/craft/${prevItem.slug}`} className="hover:opacity-70">
              ← {prevItem.title}
            </Link>
          ) : (
            <span />
          )}
          {nextItem ? (
            <Link href={`/craft/${nextItem.slug}`} className="hover:opacity-70">
              {nextItem.title} →
            </Link>
          ) : (
            <Link href="/work" className="hover:opacity-70">
              Work 목록 →
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
