import { Suspense } from "react";
import { PageBones } from "@/services/app/_components";
import Home from "@/services/app/page/home";

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Home />
    </Suspense>
  );
}
