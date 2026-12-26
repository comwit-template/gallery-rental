import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import UsesPage from "@/services/app/page/uses";

export const metadata = buildMetadata({ title: "공간 활용", description: "전시·팝업·촬영·발표에 맞춘 공간 사진과 집기 배치를 비교할 수 있습니다.", path: "/uses" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <UsesPage />
    </Suspense>
  );
}
