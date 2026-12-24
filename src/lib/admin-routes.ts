/**
 * Public admin routes.
 *
 * NEXT_PUBLIC_ADMIN_BASE_PATH is the complete public path, set once by
 * `pnpm admin:path` or chosen in the project environment. The filesystem route stays at /admin and src/proxy.ts rewrites
 * the public path to it, so app-router files never need to be renamed.
 */
export const ADMIN_BASE_PATH: string =
  process.env.NEXT_PUBLIC_ADMIN_BASE_PATH || "/관리자";

export const INTERNAL_ADMIN_BASE_PATH: string = "/admin";
export const ADMIN_AUTH_BASE_PATH = `${ADMIN_BASE_PATH}/api/auth`;
export const INTERNAL_ADMIN_AUTH_BASE_PATH = `${INTERNAL_ADMIN_BASE_PATH}/api/auth`;

export const adminRoutes = {
  /** 관리자 첫 화면은 예약이다. */
  dashboard: ADMIN_BASE_PATH,
  days: `${ADMIN_BASE_PATH}/days`,
  rooms: `${ADMIN_BASE_PATH}/rooms`,
  venue: `${ADMIN_BASE_PATH}/venue`,
  login: `${ADMIN_BASE_PATH}/login`,
  account: `${ADMIN_BASE_PATH}/account`,
} as const;

/** Match decoded prefix segments while preserving the original encoded suffix. */
export function getPathSuffix(pathname: string, basePath: string): string | null {
  const segments = pathname.split("/");
  const prefix = basePath.split("/");

  try {
    if (!prefix.every((segment, index) => decodeURIComponent(segments[index] ?? "") === segment)) {
      return null;
    }
  } catch {
    return null;
  }

  return pathname.slice(segments.slice(0, prefix.length).join("/").length);
}

export function isPathWithin(pathname: string, basePath: string) {
  return getPathSuffix(pathname, basePath) !== null;
}
