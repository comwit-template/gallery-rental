import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Reserve from "@/services/app/page/reserve";

export const metadata = buildMetadata({ title: "날짜 고르기", description: "방과 여는 날을 고르면 설치일과 철수일까지 달력에 함께 칠해지고 총액이 바로 나와요.", path: "/reserve" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Reserve />
    </Suspense>
  );
}
