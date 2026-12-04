import { PageHeader } from "@/components/PageHeader";
import { getSession } from "@/lib/cupping";
import { dbReady } from "@/lib/recipes";
import { notFound } from "next/navigation";
import { CuppingSessionView } from "../CuppingSessionView";
import { RemoteCuppingSessionView } from "../RemoteCuppingSessionView";

export default async function CuppingSessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (dbReady() && !id.startsWith("local-cupping-")) {
    const result = await getSession(id);
    if (!result) notFound();
    return (
      <>
        <PageHeader title="커핑 세션" sub="점수를 제출하면 결과가 바로 업데이트됩니다" back="/cupping" />
        <RemoteCuppingSessionView session={result.session} initialEntries={result.entries} />
      </>
    );
  }
  return (
    <>
      <PageHeader title="커핑 세션" sub="점수를 제출하면 결과가 바로 업데이트됩니다" back="/cupping" />
      <CuppingSessionView sessionId={id} />
    </>
  );
}
