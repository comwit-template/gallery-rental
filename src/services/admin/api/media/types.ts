export type UploadTicket = {
  url: string
  method: string
  headers: Record<string, string>
  publicUrl: string
}

export interface AdminMediaAPI {
  /** 사진(webp·jpeg·png)를 올릴 주소를 받는다. */
  prepare: (contentType: string) => Promise<UploadTicket>
}
