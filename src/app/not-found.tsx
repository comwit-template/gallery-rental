import Link from "next/link";
import { BrandMark } from "@/lib/components/brand-mark";
import { Button } from "@/lib/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <BrandMark className="text-[2.5rem] text-muted-foreground" />
      <h1 className="mt-8 text-[1.5rem] leading-snug font-light text-balance">찾는 화면이 없어요</h1>
      <Button asChild className="mt-8 h-12 px-7">
        <Link href="/">첫 화면으로</Link>
      </Button>
    </main>
  );
}
