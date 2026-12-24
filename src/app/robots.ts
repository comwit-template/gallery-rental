import type { MetadataRoute } from "next";
import { config } from "@/server/config";

export default function robots(): MetadataRoute.Robots {
  const base = config.SITE_URL;
  return {
    // 관리자 주소는 여기 적지 않는다. 관리자 레이아웃이 noindex 를 넣는다.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/"] },
    ...(base ? { sitemap: `${base}/sitemap.xml` } : {}),
  };
}
