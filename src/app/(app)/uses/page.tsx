import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import UsesPage from "@/services/app/page/uses";

export const metadata = buildMetadata({ title: "쓰는 방법", description: "같은 방을 전시, 팝업, 촬영, 발표로 쓴 모습과 그때의 집기 배치를 보세요.", path: "/uses" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <UsesPage />
    </Suspense>
  );
}
