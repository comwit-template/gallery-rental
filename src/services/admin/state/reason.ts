import { toast } from '@/lib/components/ui/toast'

/** 실패한 까닭을 알린다. 서버가 숨긴 오류는 두루뭉술한 말로 온다. */
export const toastError = (error: unknown) =>
  toast.error(error instanceof Error ? error.message : '문제가 생겼어요. 다시 시도해 주세요.')
