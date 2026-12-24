import type { z } from "zod";

/** 칸마다 첫 번째 오류만 꺼낸다. 문제가 없으면 null. */
export function fieldErrors(schema: z.ZodType, value: unknown): Record<string, string> | null {
  const parsed = schema.safeParse(value);
  if (parsed.success) return null;
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) errors[String(issue.path[0] ?? "")] ??= issue.message;
  return errors;
}
