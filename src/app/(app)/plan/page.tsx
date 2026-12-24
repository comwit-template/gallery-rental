import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PlanPage from "@/services/app/page/plan";

export const metadata = buildMetadata({ title: "도면에 놓아 보기", description: "집기를 도면에 끌어 놓고 돌려 보세요. 놓은 배치는 대관 신청에 그대로 담겨요.", path: "/plan" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PlanPage />
    </Suspense>
  );
}
