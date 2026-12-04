import { PageHeader } from "@/components/PageHeader";
import { dbReady } from "@/lib/recipes";
import { CuppingNewForm } from "./CuppingNewForm";

export default function NewCuppingPage() {
  return (
    <>
      <PageHeader title="새 커핑 열기" sub="샘플을 정하고, 이 기기에서 바로 점수를 모아 보세요" back="/cupping" />
      <CuppingNewForm remoteMode={dbReady()} />
    </>
  );
}
