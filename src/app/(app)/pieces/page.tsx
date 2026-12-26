import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PiecesPage from "@/services/app/page/pieces";

export const metadata = buildMetadata({ title: "집기", description: "대여 가능한 집기의 크기와 수량, 개당 요금을 확인할 수 있습니다.", path: "/pieces" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PiecesPage />
    </Suspense>
  );
}
