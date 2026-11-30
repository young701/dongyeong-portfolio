import Link from "next/link";
import { notFound } from "next/navigation";
import { CRAFT_ITEMS } from "@/data/dongyeong";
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
    <div className="mx-auto min-h-screen max-w-[640px] px-5 pb-32 pt-36">
      <Minimap />

      <div
        className="mb-10 flex items-center justify-between text-xs"
        style={{ color: "var(--colors-gray11)" }}
      >
        <Link href="/craft" className="underline-offset-4 hover:underline">
          ← Craft
        </Link>
        <span style={{ fontFamily: "var(--fonts-mono)" }}>{item.date}</span>
      </div>

      <header className="mb-8">
        <h1
          className="text-3xl font-medium tracking-tight"
          style={{ color: "var(--colors-gray12)" }}
        >
          {item.title}
        </h1>
        <p className="mt-4 text-[15px] leading-7" style={{ color: "var(--colors-gray11)" }}>
          {item.summary}
        </p>
      </header>

      {item.image && (
        <figure
          className="mb-8 overflow-hidden rounded-xl border"
          style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--colors-gray2)" }}
        >
          <img src={item.image} alt={item.title} className="block w-full" />
        </figure>
      )}

      <div className="space-y-4 text-[15px] leading-7" style={{ color: "var(--colors-gray11)" }}>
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

      <nav
        className="mt-16 flex items-center justify-between border-t pt-6 text-sm"
        style={{ borderColor: "var(--colors-gray6)" }}
      >
        {prevItem ? (
          <Link href={`/craft/${prevItem.slug}`} className="hover:opacity-70">
            <span className="block text-xs" style={{ color: "var(--colors-gray11)" }}>
              Previous
            </span>
            <span style={{ color: "var(--colors-gray12)" }}>{prevItem.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {nextItem ? (
          <Link href={`/craft/${nextItem.slug}`} className="text-right hover:opacity-70">
            <span className="block text-xs" style={{ color: "var(--colors-gray11)" }}>
              Next
            </span>
            <span style={{ color: "var(--colors-gray12)" }}>{nextItem.title}</span>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
}
