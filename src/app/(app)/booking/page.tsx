import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import BookingPage from "@/services/app/page/booking";

export const metadata = buildMetadata({ title: "신청 확인", description: "신청번호와 전화번호로 대관 신청을 확인하고 취소할 수 있어요.", path: "/booking" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <BookingPage />
    </Suspense>
  );
}
