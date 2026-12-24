import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Rooms from "@/services/app/page/rooms";

export const metadata = buildMetadata({ title: "공간과 도면", description: "1층 도면과 방마다의 빈 모습, 빌릴 수 있는 날 수, 하루 요금을 보세요.", path: "/rooms" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Rooms />
    </Suspense>
  );
}
