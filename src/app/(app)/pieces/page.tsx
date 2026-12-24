import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PiecesPage from "@/services/app/page/pieces";

export const metadata = buildMetadata({ title: "집기", description: "가벽, 좌대, 행거, 긴 테이블처럼 함께 빌릴 수 있는 집기의 크기와 개수, 요금이에요.", path: "/pieces" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PiecesPage />
    </Suspense>
  );
}
