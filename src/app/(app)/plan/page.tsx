import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PlanPage from "@/services/app/page/plan";

export const metadata = buildMetadata({ title: "도면에 집기 배치하기", description: "도면에 집기를 배치하고 링크로 공유하거나 대관 신청서에 담을 수 있습니다.", path: "/plan" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PlanPage />
    </Suspense>
  );
}
