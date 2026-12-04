import WorkIndex from "@/components/WorkIndex";

// 旧주소에서도 포트폴리오 목록·모션 갤러리를 직접 열도록 보존합니다.
export default function ArchivePage() {
  return <WorkIndex initialView="list" archive />;
}
