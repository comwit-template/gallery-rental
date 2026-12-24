import "server-only";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname } from "node:path";
import { createPresignedUploadUrl } from "../../src/server/storage";

const TYPES: Record<string, string> = { ".webp": "image/webp" };

async function uploadFile(path: string): Promise<string> {
  const contentType = TYPES[extname(path)];
  if (!contentType) throw new Error(`올릴 수 없는 파일입니다: ${path}`);
  const ticket = await createPresignedUploadUrl(path, contentType, "venue");
  if (!ticket.publicUrl) throw new Error("공개 저장소가 연결되어 있지 않습니다.");
  const response = await fetch(ticket.url, {
    method: ticket.method,
    headers: ticket.headers,
    body: new Uint8Array(readFileSync(path)),
  });
  if (!response.ok) throw new Error(`파일을 올리지 못했습니다 (${response.status}): ${path}`);
  return ticket.publicUrl;
}

/** `public/` 의 견본 파일을 저장소에 올린다. 올린 것은 기록해 두고 다시 실행할 때 건너뛴다. */
export async function uploadSampleFiles(files: string[], record: string): Promise<Record<string, string>> {
  const done: Record<string, string> = existsSync(record) ? JSON.parse(readFileSync(record, "utf8")) : {};
  const queue = files.filter((file) => !done[file]);
  mkdirSync(dirname(record), { recursive: true });
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let file = queue.shift(); file; file = queue.shift()) {
        done[file] = await uploadFile(`public${file}`);
        writeFileSync(record, JSON.stringify(done, null, 2));
      }
    }),
  );
  return done;
}
