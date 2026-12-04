import Link from "next/link";
import { notFound } from "next/navigation";
import { NOTES } from "@/data/dongyeong";
import { ReadingScan } from "@/components/MotionElements";
import { Minimap } from "@/components/Minimap";

export function generateStaticParams() {
  return NOTES.map((n) => ({ id: n.id }));
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = NOTES.find((n) => n.id === id);
  if (!note) notFound();

  const numId = Number(id);
  const prevId = numId > 1 ? String(numId - 1) : null;
  const nextId = numId < NOTES.length ? String(numId + 1) : null;

  return (
    <div className="dd-root min-h-screen pb-28">
      <Minimap />
      <ReadingScan target="#content" label="" />

      <div className="dd-container">
        <div
          className="mb-6 flex items-center justify-between text-xs"
          style={{ color: "var(--colors-gray11)" }}
        >
          <Link href="/notes" className="underline-offset-4 hover:underline">
            ← Field Notes 목록
          </Link>
          <span style={{ fontFamily: "var(--fonts-mono)" }}>
            NOTE 0{note.id} · {note.label}
          </span>
        </div>

        <h1 className="t-h1 mb-10">{note.title}</h1>

        <article className="max-w-[700px] space-y-6">
          {note.blocks.map((block, i) => {
            if (block.type === "h2") {
              return (
                <h2 key={i} className="t-h2 pt-6">
                  {block.text}
                </h2>
              );
            }
            if (block.type === "blockquote") {
              return (
                <blockquote
                  key={i}
                  className="border-l-2 pl-5 text-lg font-bold leading-relaxed"
                  style={{
                    borderColor: "var(--accent)",
                    color: "var(--colors-gray12)",
                  }}
                >
                  {block.text}
                </blockquote>
              );
            }
            if (block.type === "code") {
              return (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border"
                  style={{
                    borderColor: "var(--colors-gray6)",
                    backgroundColor: "var(--colors-gray2)",
                  }}
                >
                  {block.caption && (
                    <div
                      className="t-meta border-b px-4 py-2"
                      style={{ borderColor: "var(--colors-gray6)" }}
                    >
                      {block.caption}
                    </div>
                  )}
                  <pre
                    className="overflow-x-auto p-4 text-sm leading-relaxed"
                    style={{ color: "var(--colors-gray12)" }}
                  >
                    <code>{block.text}</code>
                  </pre>
                </div>
              );
            }
            if (block.type === "img" && block.src) {
              return (
                <img
                  key={i}
                  src={block.src}
                  alt={note.title}
                  className="my-4 w-32 rounded-lg border object-cover"
                  style={{ borderColor: "var(--colors-gray6)" }}
                />
              );
            }
            return (
              <p key={i} className="t-body">
                {block.text}
              </p>
            );
          })}
        </article>

        <nav
          className="mt-16 flex items-center justify-between border-t pt-6 text-sm"
          style={{ borderColor: "var(--colors-gray6)" }}
        >
          {prevId ? (
            <Link href={`/notes/${prevId}`} className="hover:opacity-70">
              ← Note 0{prevId}
            </Link>
          ) : (
            <span />
          )}
          {nextId ? (
            <Link href={`/notes/${nextId}`} className="hover:opacity-70">
              Note 0{nextId} →
            </Link>
          ) : (
            <Link href="/work" className="hover:opacity-70">
              Work 보기 →
            </Link>
          )}
        </nav>
      </div>
    </div>
  );
}
