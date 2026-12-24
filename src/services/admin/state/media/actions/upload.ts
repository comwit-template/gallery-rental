import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { resizeImageVariants, uploadPresignedImage } from '@/lib/image'
import { adminMedia } from '@/services/admin/api/media'
import { media } from '../model'
import type { AdminMediaActions } from '../types'

async function put(blob: Blob): Promise<string> {
  const ticket = await adminMedia.prepare(blob.type)
  await uploadPresignedImage(ticket, blob)
  return ticket.publicUrl
}

export const uploadActions = action<AdminMediaActions>(({ state }) => {
  class UploadActions {
    private model = state(media)

    uploadImage(file: File) {
      return this.track(async () => {
        const { full, thumb } = await resizeImageVariants(file)
        const [thumbUrl, url] = [await put(thumb.blob), await put(full.blob)]
        return { url, width: full.width, height: full.height, thumb: thumbUrl, tone: full.tone }
      })
    }

    private async track<T>(work: () => Promise<T>): Promise<T | null> {
      this.model.uploading += 1
      try {
        return await work()
      } catch (error) {
        toast.error(error instanceof Error ? error.message : '올리지 못했어요. 다시 시도해 주세요.')
        return null
      } finally {
        this.model.uploading -= 1
      }
    }
  }
  return new UploadActions()
})
