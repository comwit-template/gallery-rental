import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import "@fontsource-variable/advent-pro/wdth.css";
import "./globals.css";
// Let Client Component SSR .suspend() queryFn execute Server Functions in the same request scope.
import "@/lib/server-action/ssr-bridge";
import { config } from "@/server/config";
import { rootMetadata, siteConfig } from "@/lib/seo";
import { RootLayout } from "@/lib/layout";
import { ReactGrabInit } from "@/lib/components/react-grab-init";
import { SandboxBridge } from "@/lib/components/sandbox-bridge";
import { ServiceWorkerRegister } from "@/lib/components/service-worker-register";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  display: "swap",
  weight: "45 920",
  variable: "--font-pretendard",
});

// Set maximum execution time for server actions and routes (5 minutes)
export const maxDuration = 300;

// 손가락으로 화면을 키울 수 있게 확대를 막지 않는다.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ecebe9",
};

export const metadata: Metadata = rootMetadata(config.SITE_URL);

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={siteConfig.lang} className={pretendard.variable}>
      <body className="antialiased">
        <RootLayout>
          {/* Global dynamic boundary: let service layouts/pages read request data without breaking the static shell. */}
          <Suspense fallback={null}>{children}</Suspense>
        </RootLayout>
        <ReactGrabInit />
        <SandboxBridge />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
