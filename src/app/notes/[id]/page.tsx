import Link from "next/link";
import { notFound } from "next/navigation";
import { NOTES } from "@/data/dongyeong";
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
    <div className="mx-auto min-h-screen max-w-[640px] px-6 pb-32 pt-36">
      <Minimap />

      <div
        className="mb-10 flex items-center justify-between text-xs"
        style={{ color: "var(--colors-gray11)" }}
      >
        <Link href="/notes" className="underline-offset-4 hover:underline">
          ← Field Notes
        </Link>
        <span style={{ fontFamily: "var(--fonts-mono)" }}>
          NOTE 0{note.id} · {note.label}
        </span>
      </div>

      <h1
        className="mb-8 text-2xl font-medium tracking-tight sm:text-3xl"
        style={{ color: "var(--colors-gray12)" }}
      >
        {note.title}
      </h1>

      <article className="space-y-5 text-[15px] leading-7">
        {note.blocks.map((block, i) => {
          if (block.type === "h2") {
            return (
              <h2
                key={i}
                className="pt-5 text-lg font-medium"
                style={{ color: "var(--colors-gray12)" }}
              >
                {block.text}
              </h2>
            );
          }
          if (block.type === "blockquote") {
            return (
              <blockquote
                key={i}
                className="border-l-2 pl-4 text-lg font-medium"
                style={{
                  borderColor: "var(--orange2)",
                  color: "var(--colors-gray12)",
                }}
              >
                {block.text}
              </blockquote>
            );
          }
          if (block.type === "img" && block.src) {
            return (
              <img
                key={i}
                src={block.src}
                alt={note.title}
                className="my-4 w-36 rounded-lg border object-cover"
                style={{ borderColor: "var(--colors-gray6)" }}
              />
            );
          }
          return (
            <p key={i} style={{ color: "var(--colors-gray11)" }}>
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
          <span />
        )}
      </nav>
    </div>
  );
}
