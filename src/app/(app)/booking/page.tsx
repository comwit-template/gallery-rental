import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import BookingPage from "@/services/app/page/booking";

export const metadata = buildMetadata({ title: "신청 확인", description: "신청번호와 전화번호로 신청 내역을 조회할 수 있습니다. 확정 전에는 직접 취소할 수 있습니다.", path: "/booking" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <BookingPage />
    </Suspense>
  );
}
