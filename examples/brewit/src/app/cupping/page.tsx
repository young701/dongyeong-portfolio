import { PageHeader } from "@/components/PageHeader";
import { listMySessions } from "@/lib/cupping";
import { dbReady } from "@/lib/recipes";
import { CuppingSessionList } from "./CuppingSessionList";

export default async function CuppingPage() {
  const remoteMode = dbReady();
  const sessions = remoteMode ? await listMySessions() : [];
  return (
    <>
      <PageHeader title="퍼블릭 커핑" sub="종이 없이 채점하고, 집계는 자동으로 모입니다" />
      <CuppingSessionList remoteMode={remoteMode} initialSessions={sessions} />
    </>
  );
}
