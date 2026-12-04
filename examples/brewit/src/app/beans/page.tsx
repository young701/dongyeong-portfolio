import { PageHeader } from "@/components/PageHeader";
import { BeanScanner } from "./BeanScanner";

export const metadata = { title: "원두 기록 — Brewit" };

export default function BeansPage() {
  return (
    <>
      <PageHeader title="원두 기록" sub="봉투를 찍으면 읽어서 채워드려요" back="/" />
      <BeanScanner />
    </>
  );
}
