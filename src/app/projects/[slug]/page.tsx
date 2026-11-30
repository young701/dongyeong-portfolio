import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { PROJECTS } from "@/data/dongyeong";
import { Minimap } from "@/components/Minimap";

export function generateStaticParams() {
  return PROJECTS.map((item) => ({ slug: item.slug }));
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const idx = PROJECTS.findIndex((item) => item.slug === slug);
  if (idx === -1) notFound();

  const item = PROJECTS[idx];
  const prevItem = idx > 0 ? PROJECTS[idx - 1] : null;
  const nextItem = idx < PROJECTS.length - 1 ? PROJECTS[idx + 1] : null;

  return (
    <div className="mx-auto min-h-screen max-w-[640px] px-6 pb-32 pt-36">
      <Minimap />

      <div
        className="mb-10 flex items-center justify-between text-xs"
        style={{ color: "var(--colors-gray11)" }}
      >
        <Link href="/projects" className="underline-offset-4 hover:underline">
          ← Projects
        </Link>
        <span style={{ fontFamily: "var(--fonts-mono)" }}>{item.category}</span>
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

        <div className="mt-5 flex flex-wrap gap-1.5">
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
      </header>

      {item.image && (
        <figure
          className="mb-8 overflow-hidden rounded-xl border"
          style={{ borderColor: "var(--colors-gray6)", backgroundColor: "var(--colors-gray2)" }}
        >
          <img
            src={item.image}
            alt={item.title}
            className="block w-full object-cover"
            loading="lazy"
          />
        </figure>
      )}

      <ul className="space-y-4 text-[15px] leading-7" style={{ color: "var(--colors-gray11)" }}>
        {item.details.map((line, i) => (
          <li key={i}>· {line}</li>
        ))}
      </ul>

      {item.note && (
        <p
          className="mt-8 rounded-lg border p-4 text-xs leading-relaxed"
          style={{
            borderColor: "var(--colors-gray6)",
            backgroundColor: "var(--colors-gray2)",
            color: "var(--colors-gray11)",
          }}
        >
          {item.note}
        </p>
      )}

      {item.href && (
        <div className="mt-8">
          {item.external ? (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-75"
              style={{
                borderColor: "var(--colors-gray6)",
                backgroundColor: "var(--colors-gray12)",
                color: "var(--sheet-bg)",
              }}
            >
              <span>{item.linkLabel || "원문 보기"}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          ) : (
            <Link
              href={item.href}
              className="inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-opacity hover:opacity-75"
              style={{
                borderColor: "var(--colors-gray6)",
                backgroundColor: "var(--colors-gray12)",
                color: "var(--sheet-bg)",
              }}
            >
              <span>상세 쇼케이스 보기</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      <nav
        className="mt-16 flex items-center justify-between border-t pt-6 text-sm"
        style={{ borderColor: "var(--colors-gray6)" }}
      >
        {prevItem ? (
          <Link href={`/projects/${prevItem.slug}`} className="hover:opacity-70">
            <span className="block text-xs" style={{ color: "var(--colors-gray11)" }}>
              Previous
            </span>
            <span style={{ color: "var(--colors-gray12)" }}>{prevItem.title}</span>
          </Link>
        ) : (
          <span />
        )}
        {nextItem ? (
          <Link href={`/projects/${nextItem.slug}`} className="text-right hover:opacity-70">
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
